import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { PrestamosController } from './prestamos.controller';
import { PrestamosService } from './prestamos.service';
import { UsuariosClient } from './clients/usuarios.client';
import { LibrosClient } from './clients/libros.client';
import { supabaseProvider } from '../supabase.provider';

@Module({
  // HttpModule habilita HttpService para comunicarse con Usuarios y Libros
  imports: [HttpModule],
  controllers: [PrestamosController],
  providers: [PrestamosService, UsuariosClient, LibrosClient, supabaseProvider],
})
export class PrestamosModule {}
