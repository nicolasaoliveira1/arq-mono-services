import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const port = process.env.PORT ?? 3001;
  await app.listen(port);
  console.log(`\n🏥 Clinica Core Service (Microsserviços) rodando em http://localhost:${port}`);
  console.log(
    `   Notificações remoto: ${process.env.NOTIFICACOES_SERVICE_URL ?? 'http://localhost:3002'}/v1/notificacoes\n`,
  );
}

bootstrap();
