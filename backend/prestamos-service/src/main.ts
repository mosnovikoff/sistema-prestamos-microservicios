import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Permite que el frontend Angular (otro origen/puerto) consuma la API
  app.enableCors();

  // Valida los DTO automaticamente con class-validator
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = Number(process.env.PORT) || 3003;
  await app.listen(port);
  console.log(`Microservicio de Prestamos escuchando en http://localhost:${port}`);
}
void bootstrap();
