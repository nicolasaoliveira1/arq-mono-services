import { Controller, Get, UseGuards } from '@nestjs/common';
import { NotificacoesService } from './notificacoes.service';
import { AuthGuard } from '../../shared/auth/auth.guard';

@Controller('notificacoes')
@UseGuards(AuthGuard)
export class NotificacoesController {
  constructor(private readonly notificacoesService: NotificacoesService) {}

  @Get()
  listar() {
    return this.notificacoesService.listarTodas();
  }
}
