import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { DataSource, Repository } from 'typeorm';
import { Consulta } from './consulta.entity';
import { AgendarConsultaDto } from './dto/agendar-consulta.dto';
import { PacientesService } from '../pacientes/pacientes.service';
import { ProfissionaisService } from '../profissionais/profissionais.service';
import { AgendaService } from '../agenda/agenda.service';
import { NotificacoesHttpClient } from '../../clients/notificacoes-http.client';
import { AppLoggerService } from '../../shared/logger/app-logger.service';

@Injectable()
export class ConsultasService {
  constructor(
    @InjectRepository(Consulta)
    private readonly consultaRepo: Repository<Consulta>,
    private readonly dataSource: DataSource,
    private readonly pacientesService: PacientesService,
    private readonly profissionaisService: ProfissionaisService,
    private readonly agendaService: AgendaService,
    private readonly notificacoesClient: NotificacoesHttpClient,
    private readonly logger: AppLoggerService,
  ) {}

  /**
   * FLUXO PRINCIPAL EM MICROSSERVIÇOS (após extrair `notificacoes` ✂️):
   *
   * 1. Transação LOCAL no `clinica-core.sqlite` (reserva horário + salva consulta com statusNotificacao = PENDENTE)
   * 2. Chamada de REDE HTTP para `notificacoes-service` (POST /v1/notificacoes)
   *    - Sem transação global ACID!
   *    - Se a rede falhar ou der timeout:
   *        a) Estado intermediário (`PENDENTE_REENVIO`), OU
   *        b) Compensação explícita (cancela consulta + libera horário)
   */
  async agendar(dto: AgendarConsultaDto, correlationIdHeader?: string) {
    const correlationId = correlationIdHeader ?? randomUUID().slice(0, 8);
    this.logger.logStep(correlationId, 'ConsultasService', 'Iniciando agendamento (Microsserviços)');

    const paciente = await this.pacientesService.buscarPorId(dto.pacienteId, correlationId);
    const profissional = await this.profissionaisService.buscarPorId(
      dto.profissionalId,
      correlationId,
    );

    // 1. Transação LOCAL (apenas no banco clinica-core.sqlite)
    const { consulta, horario } = await this.dataSource.transaction(async (manager) => {
      const horarioReservado = await this.agendaService.reservarHorario(
        dto.horarioId,
        profissional.id,
        correlationId,
        manager,
      );

      const novaConsulta = manager.create(Consulta, {
        pacienteId: paciente.id,
        profissionalId: profissional.id,
        horarioId: horarioReservado.id,
        dataHora: horarioReservado.dataHora,
        status: 'AGENDADA',
        statusNotificacao: 'PENDENTE',
      });

      const consultaSalva = await manager.save(Consulta, novaConsulta);
      return { consulta: consultaSalva, horario: horarioReservado };
    });

    // 2. Chamada de REDE para o microsserviço `notificacoes-service` (FORA da transação!)
    const resultadoRede = await this.notificacoesClient.enviarConfirmacao(
      {
        consultaId: consulta.id,
        destinatario: paciente.email,
        canal: dto.canalNotificacao ?? 'EMAIL',
        mensagem: `Olá ${paciente.nome}, sua consulta com ${profissional.nome} (${profissional.especialidade}) foi agendada para ${horario.dataHora}.`,
        simularErro: dto.simularErroNotificacao,
        simularAtrasoMs: dto.simularAtrasoMs,
      },
      correlationId,
    );

    if (resultadoRede.sucesso) {
      consulta.statusNotificacao = 'ENVIADA';
      await this.consultaRepo.save(consulta);

      return {
        arquitetura: 'MICROSSERVICOS',
        correlationId,
        consulta,
        horario,
        notificacaoRemota: resultadoRede.dados,
        tentativasRede: resultadoRede.tentativas,
      };
    }

    // 3. FALHA PARCIAL — NÃO EXISTE ROLLBACK GLOBAL AUTOMÁTICO!
    if (dto.compensarEmCasoDeFalha) {
      this.logger.logWarn(
        correlationId,
        'ConsultasService',
        'Executando COMPENSAÇÃO explícita: cancelando consulta e liberando horário na agenda.',
      );

      await this.dataSource.transaction(async (manager) => {
        await this.agendaService.liberarHorario(horario.id, correlationId, manager);
        await manager.update(
          Consulta,
          { id: consulta.id },
          { status: 'CANCELADA_POR_COMPENSACAO', statusNotificacao: 'FALHOU' },
        );
      });

      const consultaCompensada = await this.consultaRepo.findOneBy({ id: consulta.id });
      return {
        arquitetura: 'MICROSSERVICOS',
        correlationId,
        estrategiaFalhaParcial: 'COMPENSACAO_EXPLICITA',
        erroRede: resultadoRede.erro,
        tentativasRede: resultadoRede.tentativas,
        consulta: consultaCompensada,
        observacao:
          'Sem transação global ACID, foi necessário compensar manualmente liberando o horário e cancelando a consulta.',
      };
    }

    // Padrão: conviver com estado intermediário (consistência eventual)
    consulta.statusNotificacao = 'PENDENTE_REENVIO';
    await this.consultaRepo.save(consulta);

    return {
      arquitetura: 'MICROSSERVICOS',
      correlationId,
      estrategiaFalhaParcial: 'ESTADO_INTERMEDIARIO',
      erroRede: resultadoRede.erro,
      tentativasRede: resultadoRede.tentativas,
      consulta,
      horario,
      observacao:
        'A consulta foi confirmada no clinica-core-service mesmo com o notificacoes-service fora/falhando. Status ficou em PENDENTE_REENVIO (consistência eventual).',
    };
  }

  async listarTodas(): Promise<Consulta[]> {
    return this.consultaRepo.find({ order: { id: 'DESC' } });
  }
}
