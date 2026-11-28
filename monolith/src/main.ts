import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

/**
 * Um único ponto de entrada (main.ts) sobe o sistema inteiro com `npm run start`.
 */
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`\n🏥 Monolito Modular (Clínica) rodando em http://localhost:${port}`);
  console.log(`   Teste principal: POST http://localhost:${port}/consultas\n`);
}

bootstrap();
