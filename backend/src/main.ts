import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: process.env.FRONTEND_URL ?? 'http://localhost:3000',
  });

  if (!process.env.PORT) {
    throw new Error('PORT environment variable is not defined');
  }

  await app.listen(process.env.PORT ?? 4000);
}
bootstrap();
