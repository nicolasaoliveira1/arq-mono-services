import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { PacientesService } from '../modules/pacientes/pacientes.service';
import { ProfissionaisService } from '../modules/profissionais/profissionais.service';
import { AgendaService } from '../modules/agenda/agenda.service';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger('SeedService');

  constructor(
    private readonly pacientesService: PacientesService,
    private readonly profissionaisService: ProfissionaisService,
    private readonly agendaService: AgendaService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const pacientes = await this.pacientesService.listarTodos();
    if (pacientes.length > 0) {
      return;
    }

    const paciente = await this.pacientesService.criar({
      nome: 'Maria Silva',
      email: 'maria.silva@email.com',
      telefone: '(51) 99999-1111',
    });

    const profissional = await this.profissionaisService.criar({
      nome: 'Dr. Carlos Mendes',
      especialidade: 'Cardiologia',
      crm: 'CRM-RS 12345',
    });

    await this.agendaService.criarHorario({
      profissionalId: profissional.id,
      dataHora: '2026-11-20T09:00:00',
    });
    await this.agendaService.criarHorario({
      profissionalId: profissional.id,
      dataHora: '2026-11-20T10:00:00',
    });
    await this.agendaService.criarHorario({
      profissionalId: profissional.id,
      dataHora: '2026-11-20T14:00:00',
    });

    this.logger.log(
      `Seed concluído no clinica-core-service: Paciente #${paciente.id}, Profissional #${profissional.id} e 3 horários.`,
    );
  }
}
