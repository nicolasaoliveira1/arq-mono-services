import { Body, Controller, Get, Headers, Post } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { NotificacoesService } from './notificacoes.service';
import { CriarNotificacaoV1Dto } from './dto/criar-notificacao-v1.dto';

@Controller('v1/notificacoes')
export class NotificacoesController {
  constructor(private readonly notificacoesService: NotificacoesService) {}

  @Post()
  enviar(
    @Body() dto: CriarNotificacaoV1Dto,
    @Headers('x-idempotency-key') idempotencyKey?: string,
    @Headers('x-correlation-id') correlationId?: string,
  ) {
    const key = idempotencyKey ?? `consulta-${dto.consultaId}`;
    const trace = correlationId ?? randomUUID().slice(0, 8);
    return this.notificacoesService.enviar(dto, key, trace);
  }

  @Get()
  listar() {
    return this.notificacoesService.listarTodas();
  }

  @Get('health')
  health() {
    return { service: 'notificacoes-service', status: 'UP', contrato: 'v1' };
  }
}
