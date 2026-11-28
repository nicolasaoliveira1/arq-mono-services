import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Consulta } from './consulta.entity';
import { ConsultasService } from './consultas.service';
import { ConsultasController } from './consultas.controller';
import { PacientesModule } from '../pacientes/pacientes.module';
import { ProfissionaisModule } from '../profissionais/profissionais.module';
import { AgendaModule } from '../agenda/agenda.module';
import { NotificacoesHttpClient } from '../../clients/notificacoes-http.client';

@Module({
  imports: [
    TypeOrmModule.forFeature([Consulta]),
    PacientesModule,
    ProfissionaisModule,
    AgendaModule,
  ],
  controllers: [ConsultasController],
  // Repare: NotificacoesModule saiu daqui e virou um cliente HTTP remoto!
  providers: [ConsultasService, NotificacoesHttpClient],
})
export class ConsultasModule {}
