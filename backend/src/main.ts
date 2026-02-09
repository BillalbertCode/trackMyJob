import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: process.env.FRONTEND_URL ?? 'http://localhost:3000',
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Elimina campos que no estén en el DTO
      forbidNonWhitelisted: true, // Lanza error si envían campos extraños
      transform: true, // Convierte tipos automáticamente (ej: string a number)
    }),
  );

  if (!process.env.PORT) {
    throw new Error('PORT environment variable is not defined');
  }

  await app.listen(process.env.PORT ?? 4000);
}
bootstrap();