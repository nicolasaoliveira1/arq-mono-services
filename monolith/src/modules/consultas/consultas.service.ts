import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { DataSource, Repository } from 'typeorm';
import { Consulta } from './consulta.entity';
import { AgendarConsultaDto } from './dto/agendar-consulta.dto';
import { PacientesService } from '../pacientes/pacientes.service';
import { ProfissionaisService } from '../profissionais/profissionais.service';
import { AgendaService } from '../agenda/agenda.service';
import { NotificacoesService } from '../notificacoes/notificacoes.service';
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
    private readonly notificacoesService: NotificacoesService,
    private readonly logger: AppLoggerService,
  ) {}

  /**
   * FLUXO PRINCIPAL: Paciente agenda uma consulta
   *
   * POST /consultas
   *   → ConsultasController.agendar()
   *     → ConsultasService.agendar()
   *       → PacientesService.buscarPorId()          (chamada de função)
   *       → ProfissionaisService.buscarPorId()      (chamada de função)
   *       → [TRANSAÇÃO ÚNICA ACID]
   *           → AgendaService.reservarHorario()     (chamada de função)
   *           → manager.save(Consulta)              (tabela própria)
   *           → NotificacoesService.enviarConfirmacao() (chamada de função)
   *
   * VANTAGEM PROVADA #1 (Transação única):
   * Se qualquer passo dentro de `this.dataSource.transaction` falhar
   * (ex: simularErroNotificacao: true), a reserva da agenda e a consulta
   * são AUTOMATICAMENTE desfeitas (rollback ACID).
   */
  async agendar(dto: AgendarConsultaDto) {
    const traceId = randomUUID().slice(0, 8);
    this.logger.logStep(traceId, 'ConsultasService', 'Iniciando agendamento de consulta');

    // 1. Chamadas de função aos services públicos (sem acessar tabelas alheias)
    const paciente = await this.pacientesService.buscarPorId(dto.pacienteId, traceId);
    const profissional = await this.profissionaisService.buscarPorId(dto.profissionalId, traceId);

    // 2. Transação única ACID envolvendo múltiplos módulos no mesmo banco
    const resultado = await this.dataSource.transaction(async (manager) => {
      const horario = await this.agendaService.reservarHorario(
        dto.horarioId,
        profissional.id,
        traceId,
        manager,
      );

      this.logger.logStep(traceId, 'ConsultasService', 'Gravando consulta no banco único');
      const consulta = manager.create(Consulta, {
        pacienteId: paciente.id,
        profissionalId: profissional.id,
        horarioId: horario.id,
        dataHora: horario.dataHora,
        status: 'AGENDADA',
      });
      const consultaSalva = await manager.save(Consulta, consulta);

      const notificacao = await this.notificacoesService.enviarConfirmacao(
        {
          consultaId: consultaSalva.id,
          destinatario: paciente.email,
          canal: dto.canalNotificacao ?? 'EMAIL',
          mensagem: `Olá ${paciente.nome}, sua consulta com ${profissional.nome} (${profissional.especialidade}) foi agendada para ${horario.dataHora}.`,
          simularErro: dto.simularErroNotificacao,
        },
        traceId,
        manager,
      );

      return { consulta: consultaSalva, horario, notificacao };
    });

    this.logger.logStep(
      traceId,
      'ConsultasService',
      `Agendamento #${resultado.consulta.id} concluído com sucesso!`,
    );

    return {
      arquitetura: 'MONOLITO_MODULAR',
      traceId,
      ...resultado,
    };
  }

  async listarTodas(): Promise<Consulta[]> {
    return this.consultaRepo.find({ order: { id: 'DESC' } });
  }
}
