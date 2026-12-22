import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrestamosModule } from './prestamos/prestamos.module';

@Module({
  imports: [
    // Carga el archivo .env y deja las variables en process.env
    ConfigModule.forRoot({ isGlobal: true }),
    PrestamosModule,
  ],
})
export class AppModule {}
