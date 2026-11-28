import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ConsultasService } from './consultas.service';
import { AgendarConsultaDto } from './dto/agendar-consulta.dto';
import { AuthGuard } from '../../shared/auth/auth.guard';

@Controller('consultas')
@UseGuards(AuthGuard)
export class ConsultasController {
  constructor(private readonly consultasService: ConsultasService) {}

  /**
   * Ponto ideal para colocar UM ÚNICO BREAKPOINT e depurar o fluxo inteiro
   * com Step Into (F11) dentro do mesmo processo.
   */
  @Post()
  agendar(@Body() dto: AgendarConsultaDto) {
    return this.consultasService.agendar(dto);
  }

  @Get()
  listar() {
    return this.consultasService.listarTodas();
  }
}
