import { HttpService } from '@nestjs/axios';
import { Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { isAxiosError } from 'axios';
import { firstValueFrom } from 'rxjs';

/** Datos mínimos del usuario que necesita Préstamos */
export interface UsuarioRemoto {
  id: string;
  nombre: string;
  email: string;
}

@Injectable()
export class UsuariosClient {
  private readonly baseUrl = process.env.USUARIOS_SERVICE_URL ?? 'http://localhost:3001';

  constructor(private readonly http: HttpService) {}

  /** GET {USUARIOS_SERVICE_URL}/usuarios/:id -> lanza 404 si el usuario no existe */
  async obtenerUsuario(id: string): Promise<UsuarioRemoto> {
    try {
      const { data } = await firstValueFrom(
        this.http.get<UsuarioRemoto>(`${this.baseUrl}/usuarios/${id}`),
      );
      return data;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) {
        throw new NotFoundException(`El usuario con id ${id} no existe`);
      }
      throw new ServiceUnavailableException('No se pudo conectar con el servicio de Usuarios');
    }
  }
}
