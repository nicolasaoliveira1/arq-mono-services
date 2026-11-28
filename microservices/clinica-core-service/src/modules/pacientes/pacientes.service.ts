import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Paciente } from './paciente.entity';
import { AppLoggerService } from '../../shared/logger/app-logger.service';

@Injectable()
export class PacientesService {
  constructor(
    @InjectRepository(Paciente)
    private readonly pacienteRepo: Repository<Paciente>,
    private readonly logger: AppLoggerService,
  ) {}

  async criar(dados: { nome: string; email: string; telefone: string }): Promise<Paciente> {
    return this.pacienteRepo.save(this.pacienteRepo.create(dados));
  }

  async listarTodos(): Promise<Paciente[]> {
    return this.pacienteRepo.find();
  }

  async buscarPorId(id: number, correlationId = 'direct'): Promise<Paciente> {
    this.logger.logStep(correlationId, 'PacientesService', `Validando paciente #${id}`);
    const paciente = await this.pacienteRepo.findOneBy({ id });
    if (!paciente) {
      throw new NotFoundException(`Paciente #${id} não encontrado.`);
    }
    return paciente;
  }
}
