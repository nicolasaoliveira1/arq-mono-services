import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { HorarioAgenda } from './horario-agenda.entity';
import { CriarHorarioDto } from './dto/criar-horario.dto';
import { AppLoggerService } from '../../shared/logger/app-logger.service';

@Injectable()
export class AgendaService {
  constructor(
    @InjectRepository(HorarioAgenda)
    private readonly horarioRepo: Repository<HorarioAgenda>,
    private readonly logger: AppLoggerService,
  ) {}

  async criarHorario(dto: CriarHorarioDto): Promise<HorarioAgenda> {
    const horario = this.horarioRepo.create({ ...dto, disponivel: true });
    return this.horarioRepo.save(horario);
  }

  async listarHorarios(): Promise<HorarioAgenda[]> {
    return this.horarioRepo.find();
  }

  /**
   * Método público chamado por ConsultasService dentro da MESMA transação ACID.
   * O módulo `agenda` continua sendo o único dono da tabela `horarios_agenda`.
   */
  async reservarHorario(
    horarioId: number,
    profissionalId: number,
    traceId: string,
    manager?: EntityManager,
  ): Promise<HorarioAgenda> {
    this.logger.logStep(traceId, 'AgendaService', `Reservando horário #${horarioId}`);

    const repo = manager ? manager.getRepository(HorarioAgenda) : this.horarioRepo;
    const horario = await repo.findOneBy({ id: horarioId, profissionalId });

    if (!horario) {
      throw new NotFoundException(
        `Horário #${horarioId} não encontrado para o profissional #${profissionalId}.`,
      );
    }

    if (!horario.disponivel) {
      throw new ConflictException(`Horário #${horarioId} (${horario.dataHora}) já está ocupado.`);
    }

    horario.disponivel = false;
    return repo.save(horario);
  }
}
