import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notificacao } from './notificacoes/notificacao.entity';
import { NotificacoesController } from './notificacoes/notificacoes.controller';
import { NotificacoesService } from './notificacoes/notificacoes.service';

@Module({
  imports: [
    // Banco exclusivo deste microsserviço (Banco por serviço)
    TypeOrmModule.forRoot({
      type: 'sqljs',
      location: 'notificacoes.sqlite',
      autoSave: true,
      entities: [Notificacao],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([Notificacao]),
  ],
  controllers: [NotificacoesController],
  providers: [NotificacoesService],
})
export class AppModule {}
