import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notificacao } from './notificacao.entity';
import { CriarNotificacaoV1Dto } from './dto/criar-notificacao-v1.dto';

@Injectable()
export class NotificacoesService {
  private readonly logger = new Logger('NotificacoesMicroservice');

  constructor(
    @InjectRepository(Notificacao)
    private readonly notificacaoRepo: Repository<Notificacao>,
  ) {}

  async enviar(
    dto: CriarNotificacaoV1Dto,
    idempotencyKey: string,
    correlationId: string,
  ): Promise<{ notificacao: Notificacao; deduplicada: boolean }> {
    this.logger.log(
      `[correlation=${correlationId}] Recebida requisição HTTP POST /v1/notificacoes (consulta #${dto.consultaId}, key=${idempotencyKey})`,
    );

    // 1. Idempotência: evita duplicar envio se o cliente fizer retry após timeout
    const existente = await this.notificacaoRepo.findOneBy({ idempotencyKey });
    if (existente) {
      this.logger.warn(
        `[correlation=${correlationId}] Requisição duplicada detectada pela idempotencyKey=${idempotencyKey}. Retornando notificação #${existente.id}.`,
      );
      return { notificacao: existente, deduplicada: true };
    }

    // 2. Simulação didática de latência de rede / timeout
    if (dto.simularAtrasoMs && dto.simularAtrasoMs > 0) {
      this.logger.warn(
        `[correlation=${correlationId}] Simulando latência de ${dto.simularAtrasoMs}ms...`,
      );
      await new Promise((resolve) => setTimeout(resolve, dto.simularAtrasoMs));
    }

    // 3. Simulação didática de falha no serviço remoto
    if (dto.simularErro) {
      this.logger.error(
        `[correlation=${correlationId}] Falha simulada no provedor externo de notificações!`,
      );
      throw new InternalServerErrorException('Provedor de notificações indisponível.');
    }

    const notificacao = this.notificacaoRepo.create({
      idempotencyKey,
      consultaId: dto.consultaId,
      destinatario: dto.destinatario,
      canal: dto.canal ?? 'EMAIL',
      mensagem: dto.mensagem,
      status: 'ENVIADA',
      correlationId,
    });

    const salva = await this.notificacaoRepo.save(notificacao);
    this.logger.log(
      `[correlation=${correlationId}] Notificação #${salva.id} persistida em notificacoes.sqlite`,
    );

    return { notificacao: salva, deduplicada: false };
  }

  async listarTodas(): Promise<Notificacao[]> {
    return this.notificacaoRepo.find({ order: { id: 'DESC' } });
  }
}
