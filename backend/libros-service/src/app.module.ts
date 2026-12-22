import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { LibrosModule } from './libros/libros.module';

@Module({
  imports: [
    // Carga el archivo .env y deja las variables en process.env
    ConfigModule.forRoot({ isGlobal: true }),
    LibrosModule,
  ],
})
export class AppModule {}
