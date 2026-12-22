import { HttpService } from '@nestjs/axios';
import { Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { isAxiosError } from 'axios';
import { firstValueFrom } from 'rxjs';

/** Datos mínimos del libro que necesita Préstamos */
export interface LibroRemoto {
  id: string;
  titulo: string;
  autor: string;
  disponible: boolean;
}

@Injectable()
export class LibrosClient {
  private readonly baseUrl = process.env.LIBROS_SERVICE_URL ?? 'http://localhost:3002';

  constructor(private readonly http: HttpService) {}

  /** GET {LIBROS_SERVICE_URL}/libros/:id -> lanza 404 si el libro no existe */
  async obtenerLibro(id: string): Promise<LibroRemoto> {
    try {
      const { data } = await firstValueFrom(
        this.http.get<LibroRemoto>(`${this.baseUrl}/libros/${id}`),
      );
      return data;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) {
        throw new NotFoundException(`El libro con id ${id} no existe`);
      }
      throw new ServiceUnavailableException('No se pudo conectar con el servicio de Libros');
    }
  }

  /** PATCH {LIBROS_SERVICE_URL}/libros/:id/disponibilidad -> marca disponible true/false */
  async actualizarDisponibilidad(id: string, disponible: boolean): Promise<LibroRemoto> {
    try {
      const { data } = await firstValueFrom(
        this.http.patch<LibroRemoto>(`${this.baseUrl}/libros/${id}/disponibilidad`, { disponible }),
      );
      return data;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) {
        throw new NotFoundException(`El libro con id ${id} no existe`);
      }
      throw new ServiceUnavailableException('No se pudo conectar con el servicio de Libros');
    }
  }
}
