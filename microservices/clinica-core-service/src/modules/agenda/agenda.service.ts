import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { HorarioAgenda } from './horario-agenda.entity';
import { AppLoggerService } from '../../shared/logger/app-logger.service';

@Injectable()
export class AgendaService {
  constructor(
    @InjectRepository(HorarioAgenda)
    private readonly horarioRepo: Repository<HorarioAgenda>,
    private readonly logger: AppLoggerService,
  ) {}

  async criarHorario(dados: { profissionalId: number; dataHora: string }): Promise<HorarioAgenda> {
    return this.horarioRepo.save(this.horarioRepo.create({ ...dados, disponivel: true }));
  }

  async listarHorarios(): Promise<HorarioAgenda[]> {
    return this.horarioRepo.find();
  }

  async reservarHorario(
    horarioId: number,
    profissionalId: number,
    correlationId: string,
    manager?: EntityManager,
  ): Promise<HorarioAgenda> {
    this.logger.logStep(correlationId, 'AgendaService', `Reservando horário #${horarioId}`);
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

  /**
   * Ação de COMPENSAÇÃO (Aula 12 — Sem transação global).
   * Como não existe rollback ACID entre serviços, desfazer a reserva exige
   * uma operação explícita de compensação em uma nova transação local.
   */
  async liberarHorario(
    horarioId: number,
    correlationId: string,
    manager?: EntityManager,
  ): Promise<void> {
    this.logger.logWarn(
      correlationId,
      'AgendaService',
      `[COMPENSAÇÃO] Liberando novamente o horário #${horarioId}`,
    );
    const repo = manager ? manager.getRepository(HorarioAgenda) : this.horarioRepo;
    await repo.update({ id: horarioId }, { disponivel: true });
  }
}
