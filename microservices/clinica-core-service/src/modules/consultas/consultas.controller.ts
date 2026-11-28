import { Body, Controller, Get, Headers, Post, UseGuards } from '@nestjs/common';
import { ConsultasService } from './consultas.service';
import { AgendarConsultaDto } from './dto/agendar-consulta.dto';
import { AuthGuard } from '../../shared/auth/auth.guard';

@Controller('consultas')
@UseGuards(AuthGuard)
export class ConsultasController {
  constructor(private readonly consultasService: ConsultasService) {}

  @Post()
  agendar(
    @Body() dto: AgendarConsultaDto,
    @Headers('x-correlation-id') correlationId?: string,
  ) {
    return this.consultasService.agendar(dto, correlationId);
  }

  @Get()
  listar() {
    return this.consultasService.listarTodas();
  }
}
