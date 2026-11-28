import { Injectable, Logger } from '@nestjs/common';

/**
 * Logger compartilhado entre todos os módulos do monolito.
 * Demonstra a vantagem "Debug fácil": todos os logs da requisição saem
 * em sequência no mesmo processo, com o mesmo traceId.
 */
@Injectable()
export class AppLoggerService {
  private readonly logger = new Logger('ClinicaMonolith');

  logStep(traceId: string, modulo: string, mensagem: string): void {
    this.logger.log(`[trace=${traceId}] [${modulo}] ${mensagem}`);
  }

  logError(traceId: string, modulo: string, mensagem: string): void {
    this.logger.error(`[trace=${traceId}] [${modulo}] ${mensagem}`);
  }
}
