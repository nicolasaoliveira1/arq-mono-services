import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Profissional } from './profissional.entity';
import { AppLoggerService } from '../../shared/logger/app-logger.service';

@Injectable()
export class ProfissionaisService {
  constructor(
    @InjectRepository(Profissional)
    private readonly profissionalRepo: Repository<Profissional>,
    private readonly logger: AppLoggerService,
  ) {}

  async criar(dados: { nome: string; especialidade: string; crm: string }): Promise<Profissional> {
    return this.profissionalRepo.save(this.profissionalRepo.create(dados));
  }

  async listarTodos(): Promise<Profissional[]> {
    return this.profissionalRepo.find();
  }

  async buscarPorId(id: number, correlationId = 'direct'): Promise<Profissional> {
    this.logger.logStep(correlationId, 'ProfissionaisService', `Validando profissional #${id}`);
    const profissional = await this.profissionalRepo.findOneBy({ id });
    if (!profissional) {
      throw new NotFoundException(`Profissional #${id} não encontrado.`);
    }
    return profissional;
  }
}
