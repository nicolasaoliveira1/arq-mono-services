import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { Notificacao } from './notificacao.entity';
import { AppLoggerService } from '../../shared/logger/app-logger.service';

export interface EnviarConfirmacaoInput {
  consultaId: number;
  destinatario: string;
  mensagem: string;
  canal?: string;
  simularErro?: boolean;
}

/**
 * ✂️ MÓDULO MARCADO PARA CORTE (primeiro candidato a virar microsserviço).
 *
 * No monolito, ele é chamado por função direta e participa da mesma transação ACID.
 * Na pasta `microservices/notificacoes-service`, este exato módulo foi extraído
 * para um processo independente com banco próprio e API HTTP versionada.
 */
@Injectable()
export class NotificacoesService {
  constructor(
    @InjectRepository(Notificacao)
    private readonly notificacaoRepo: Repository<Notificacao>,
    private readonly logger: AppLoggerService,
  ) {}

  async enviarConfirmacao(
    input: EnviarConfirmacaoInput,
    traceId: string,
    manager?: EntityManager,
  ): Promise<Notificacao> {
    this.logger.logStep(
      traceId,
      'NotificacoesService',
      `Enviando confirmação da consulta #${input.consultaId} para ${input.destinatario}`,
    );

    if (input.simularErro) {
      this.logger.logError(
        traceId,
        'NotificacoesService',
        'Falha simulada no provedor de notificação! Disparando ROLLBACK da transação única.',
      );
      throw new InternalServerErrorException(
        'Falha simulada ao enviar notificação — transação única desfeita (rollback ACID).',
      );
    }

    const repo = manager ? manager.getRepository(Notificacao) : this.notificacaoRepo;
    const notificacao = repo.create({
      consultaId: input.consultaId,
      destinatario: input.destinatario,
      canal: input.canal ?? 'EMAIL',
      mensagem: input.mensagem,
      status: 'ENVIADA',
    });

    return repo.save(notificacao);
  }

  async listarTodas(): Promise<Notificacao[]> {
    return this.notificacaoRepo.find({ order: { id: 'DESC' } });
  }
}
