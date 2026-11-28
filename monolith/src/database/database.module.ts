import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

/**
 * Uma única conexão com um único banco de dados (clinica.sqlite).
 * Cada módulo registra apenas as suas próprias tabelas (autoLoadEntities: true),
 * mantendo a propriedade dos dados separada mesmo dentro do mesmo banco.
 */
@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqljs',
      location: 'clinica.sqlite',
      autoSave: true,
      autoLoadEntities: true,
      synchronize: true,
    }),
  ],
})
export class DatabaseModule {}
