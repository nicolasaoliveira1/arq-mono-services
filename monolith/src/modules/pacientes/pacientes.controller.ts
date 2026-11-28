import { Body, Controller, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { PacientesService } from './pacientes.service';
import { CriarPacienteDto } from './dto/criar-paciente.dto';
import { AuthGuard } from '../../shared/auth/auth.guard';

@Controller('pacientes')
@UseGuards(AuthGuard)
export class PacientesController {
  constructor(private readonly pacientesService: PacientesService) {}

  @Post()
  criar(@Body() dto: CriarPacienteDto) {
    return this.pacientesService.criar(dto);
  }

  @Get()
  listar() {
    return this.pacientesService.listarTodos();
  }

  @Get(':id')
  buscarPorId(@Param('id', ParseIntPipe) id: number) {
    return this.pacientesService.buscarPorId(id);
  }
}
