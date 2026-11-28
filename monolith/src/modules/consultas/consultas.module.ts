import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Consulta } from './consulta.entity';
import { ConsultasService } from './consultas.service';
import { ConsultasController } from './consultas.controller';
import { PacientesModule } from '../pacientes/pacientes.module';
import { ProfissionaisModule } from '../profissionais/profissionais.module';
import { AgendaModule } from '../agenda/agenda.module';
import { NotificacoesModule } from '../notificacoes/notificacoes.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Consulta]),
    // Conversa com os demais módulos APENAS pelos seus services públicos exportados
    PacientesModule,
    ProfissionaisModule,
    AgendaModule,
    NotificacoesModule,
  ],
  controllers: [ConsultasController],
  providers: [ConsultasService],
})
export class ConsultasModule {}
