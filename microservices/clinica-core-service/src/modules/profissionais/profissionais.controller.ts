import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ProfissionaisService } from './profissionais.service';
import { AuthGuard } from '../../shared/auth/auth.guard';

@Controller('profissionais')
@UseGuards(AuthGuard)
export class ProfissionaisController {
  constructor(private readonly profissionaisService: ProfissionaisService) {}

  @Post()
  criar(@Body() dto: { nome: string; especialidade: string; crm: string }) {
    return this.profissionaisService.criar(dto);
  }

  @Get()
  listar() {
    return this.profissionaisService.listarTodos();
  }
}
