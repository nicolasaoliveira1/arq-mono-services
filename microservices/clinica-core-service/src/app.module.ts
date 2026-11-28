import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { SharedModule } from './shared/shared.module';
import { PacientesModule } from './modules/pacientes/pacientes.module';
import { ProfissionaisModule } from './modules/profissionais/profissionais.module';
import { AgendaModule } from './modules/agenda/agenda.module';
import { ConsultasModule } from './modules/consultas/consultas.module';
import { SeedService } from './database/seed.service';

@Module({
  imports: [
    DatabaseModule,
    SharedModule,
    PacientesModule,
    ProfissionaisModule,
    AgendaModule,
    ConsultasModule,
  ],
  providers: [SeedService],
})
export class AppModule {}
