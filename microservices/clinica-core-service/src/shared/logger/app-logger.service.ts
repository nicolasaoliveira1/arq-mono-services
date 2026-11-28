import { Injectable, Logger } from '@nestjs/common';

/**
 * Logger com correlationId para rastreamento distribuído.
 * Nos microsserviços, sem propagar o mesmo correlationId via header HTTP,
 * rastrear uma requisição entre processos diferentes vira "arqueologia" (Aula 12).
 */
@Injectable()
export class AppLoggerService {
  private readonly logger = new Logger('ClinicaCoreService');

  logStep(correlationId: string, modulo: string, mensagem: string): void {
    this.logger.log(`[correlation=${correlationId}] [${modulo}] ${mensagem}`);
  }

  logWarn(correlationId: string, modulo: string, mensagem: string): void {
    this.logger.warn(`[correlation=${correlationId}] [${modulo}] ${mensagem}`);
  }

  logError(correlationId: string, modulo: string, mensagem: string): void {
    this.logger.error(`[correlation=${correlationId}] [${modulo}] ${mensagem}`);
  }
}
