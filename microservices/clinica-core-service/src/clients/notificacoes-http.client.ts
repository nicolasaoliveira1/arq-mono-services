import { Injectable } from '@nestjs/common';
import { AppLoggerService } from '../shared/logger/app-logger.service';

export interface EnviarNotificacaoRemotaInput {
  consultaId: number;
  destinatario: string;
  mensagem: string;
  canal?: string;
  simularErro?: boolean;
  simularAtrasoMs?: number;
}

export interface ResultadoNotificacaoRemota {
  sucesso: boolean;
  tentativas: number;
  dados?: any;
  erro?: string;
}

/**
 * Cliente HTTP para o microsserviço `notificacoes-service`.
 *
 * O QUE MUDOU EM RELAÇÃO AO MONOLITO (Aula 12 — O Custo da Rede):
 * 1. Chamada de função virou chamada de REDE HTTP (pode dar timeout ou cair).
 * 2. Precisamos de Timeout + Retry + X-Idempotency-Key (falha parcial).
 * 3. Precisamos propagar X-Correlation-Id para correlacionar logs entre processos.
 * 4. Dependemos de um contrato versionado (/v1/notificacoes).
 */
@Injectable()
export class NotificacoesHttpClient {
  private readonly baseUrl = process.env.NOTIFICACOES_SERVICE_URL ?? 'http://localhost:3002';
  private readonly timeoutMs = 2000;
  private readonly maxTentativas = 2;

  constructor(private readonly logger: AppLoggerService) {}

  async enviarConfirmacao(
    input: EnviarNotificacaoRemotaInput,
    correlationId: string,
  ): Promise<ResultadoNotificacaoRemota> {
    const idempotencyKey = `consulta-${input.consultaId}`;
    let ultimoErro = 'Erro desconhecido';

    for (let tentativa = 1; tentativa <= this.maxTentativas; tentativa++) {
      try {
        this.logger.logStep(
          correlationId,
          'NotificacoesHttpClient',
          `Chamada HTTP POST ${this.baseUrl}/v1/notificacoes (tentativa ${tentativa}/${this.maxTentativas})`,
        );

        const response = await fetch(`${this.baseUrl}/v1/notificacoes`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Correlation-Id': correlationId,
            'X-Idempotency-Key': idempotencyKey,
          },
          body: JSON.stringify(input),
          signal: AbortSignal.timeout(this.timeoutMs),
        });

        if (!response.ok) {
          const texto = await response.text();
          throw new Error(`HTTP ${response.status}: ${texto}`);
        }

        const dados = await response.json();
        return { sucesso: true, tentativas: tentativa, dados };
      } catch (err: any) {
        ultimoErro = err?.message ?? String(err);
        this.logger.logWarn(
          correlationId,
          'NotificacoesHttpClient',
          `Falha na tentativa ${tentativa}/${this.maxTentativas}: ${ultimoErro}`,
        );
      }
    }

    return {
      sucesso: false,
      tentativas: this.maxTentativas,
      erro: ultimoErro,
    };
  }
}
