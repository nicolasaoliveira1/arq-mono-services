import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const port = process.env.PORT ?? 3002;
  await app.listen(port);
  console.log(`\n📨 Microsserviço Notificações (✂️) rodando em http://localhost:${port}`);
  console.log(`   API versionada: POST http://localhost:${port}/v1/notificacoes\n`);
}

bootstrap();
