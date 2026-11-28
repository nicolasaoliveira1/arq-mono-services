import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AgendaService } from './agenda.service';
import { AuthGuard } from '../../shared/auth/auth.guard';

@Controller('agenda')
@UseGuards(AuthGuard)
export class AgendaController {
  constructor(private readonly agendaService: AgendaService) {}

  @Post()
  criarHorario(@Body() dto: { profissionalId: number; dataHora: string }) {
    return this.agendaService.criarHorario(dto);
  }

  @Get()
  listar() {
    return this.agendaService.listarHorarios();
  }
}
