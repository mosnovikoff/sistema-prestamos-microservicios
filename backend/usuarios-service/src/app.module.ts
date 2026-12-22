import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { UsuariosModule } from './usuarios/usuarios.module';

@Module({
  imports: [
    // Carga el archivo .env y deja las variables en process.env
    ConfigModule.forRoot({ isGlobal: true }),
    UsuariosModule,
  ],
})
export class AppModule {}
