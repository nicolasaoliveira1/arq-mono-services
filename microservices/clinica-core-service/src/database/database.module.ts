import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

/**
 * Banco próprio do `clinica-core-service` (clinica-core.sqlite).
 * Repare que a tabela `notificacoes` NÃO existe aqui — ela pertence exclusivamente
 * ao `notificacoes-service` (notificacoes.sqlite).
 */
@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqljs',
      location: 'clinica-core.sqlite',
      autoSave: true,
      autoLoadEntities: true,
      synchronize: true,
    }),
  ],
})
export class DatabaseModule {}
