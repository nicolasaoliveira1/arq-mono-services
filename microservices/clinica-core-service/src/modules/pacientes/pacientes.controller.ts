import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { PacientesService } from './pacientes.service';
import { AuthGuard } from '../../shared/auth/auth.guard';

@Controller('pacientes')
@UseGuards(AuthGuard)
export class PacientesController {
  constructor(private readonly pacientesService: PacientesService) {}

  @Post()
  criar(@Body() dto: { nome: string; email: string; telefone: string }) {
    return this.pacientesService.criar(dto);
  }

  @Get()
  listar() {
    return this.pacientesService.listarTodos();
  }
}
