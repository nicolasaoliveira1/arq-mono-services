import { Body, Controller, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { ProfissionaisService } from './profissionais.service';
import { CriarProfissionalDto } from './dto/criar-profissional.dto';
import { AuthGuard } from '../../shared/auth/auth.guard';

@Controller('profissionais')
@UseGuards(AuthGuard)
export class ProfissionaisController {
  constructor(private readonly profissionaisService: ProfissionaisService) {}

  @Post()
  criar(@Body() dto: CriarProfissionalDto) {
    return this.profissionaisService.criar(dto);
  }

  @Get()
  listar() {
    return this.profissionaisService.listarTodos();
  }

  @Get(':id')
  buscarPorId(@Param('id', ParseIntPipe) id: number) {
    return this.profissionaisService.buscarPorId(id);
  }
}
