import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Profissional } from './profissional.entity';
import { CriarProfissionalDto } from './dto/criar-profissional.dto';
import { AppLoggerService } from '../../shared/logger/app-logger.service';

@Injectable()
export class ProfissionaisService {
  constructor(
    @InjectRepository(Profissional)
    private readonly profissionalRepo: Repository<Profissional>,
    private readonly logger: AppLoggerService,
  ) {}

  async criar(dto: CriarProfissionalDto): Promise<Profissional> {
    const profissional = this.profissionalRepo.create(dto);
    return this.profissionalRepo.save(profissional);
  }

  async listarTodos(): Promise<Profissional[]> {
    return this.profissionalRepo.find();
  }

  async buscarPorId(id: number, traceId = 'direct'): Promise<Profissional> {
    this.logger.logStep(traceId, 'ProfissionaisService', `Validando profissional #${id}`);
    const profissional = await this.profissionalRepo.findOneBy({ id });
    if (!profissional) {
      throw new NotFoundException(`Profissional #${id} não encontrado.`);
    }
    return profissional;
  }
}
