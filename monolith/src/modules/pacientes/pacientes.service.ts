import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Paciente } from './paciente.entity';
import { CriarPacienteDto } from './dto/criar-paciente.dto';
import { AppLoggerService } from '../../shared/logger/app-logger.service';

@Injectable()
export class PacientesService {
  constructor(
    @InjectRepository(Paciente)
    private readonly pacienteRepo: Repository<Paciente>,
    private readonly logger: AppLoggerService,
  ) {}

  async criar(dto: CriarPacienteDto): Promise<Paciente> {
    const paciente = this.pacienteRepo.create(dto);
    return this.pacienteRepo.save(paciente);
  }

  async listarTodos(): Promise<Paciente[]> {
    return this.pacienteRepo.find();
  }

  /**
   * Método público usado por outros módulos (ex: ConsultasService).
   * Regra do monolito modular: ninguém acessa a tabela `pacientes` diretamente.
   */
  async buscarPorId(id: number, traceId = 'direct'): Promise<Paciente> {
    this.logger.logStep(traceId, 'PacientesService', `Validando paciente #${id}`);
    const paciente = await this.pacienteRepo.findOneBy({ id });
    if (!paciente) {
      throw new NotFoundException(`Paciente #${id} não encontrado.`);
    }
    return paciente;
  }
}
