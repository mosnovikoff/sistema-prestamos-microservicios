import {
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE } from '../supabase.provider';
import { LibrosClient } from './clients/libros.client';
import { UsuariosClient } from './clients/usuarios.client';
import { CreatePrestamoDto } from './dto/create-prestamo.dto';
import { Prestamo } from './interfaces/prestamo.interface';

@Injectable()
export class PrestamosService {
  constructor(
    @Inject(SUPABASE) private readonly supabase: SupabaseClient,
    private readonly usuariosClient: UsuariosClient,
    private readonly librosClient: LibrosClient,
  ) {}

  /**
   * Registra un prestamo validando por HTTP:
   * 1) que el usuario exista (ms Usuarios)
   * 2) que el libro exista y este disponible (ms Libros)
   * Luego marca el libro como no disponible y guarda el prestamo en Supabase.
   */
  async crear(dto: CreatePrestamoDto): Promise<Prestamo> {
    // 1. Validar usuario
    await this.usuariosClient.obtenerUsuario(dto.usuario_id);

    // 2. Validar libro y su disponibilidad
    const libro = await this.librosClient.obtenerLibro(dto.libro_id);
    if (!libro.disponible) {
      throw new ConflictException('El libro no esta disponible actualmente');
    }

    // 3. Reservar el libro (marcar como no disponible)
    await this.librosClient.actualizarDisponibilidad(dto.libro_id, false);

    // 4. Guardar el prestamo
    const { data, error } = await this.supabase
      .from('prestamos')
      .insert({ usuario_id: dto.usuario_id, libro_id: dto.libro_id, estado: 'ACTIVO' })
      .select()
      .single();

    if (error) {
      // Rollback: si no se pudo guardar, liberar el libro nuevamente
      try {
        await this.librosClient.actualizarDisponibilidad(dto.libro_id, true);
      } catch {
        // se ignora el fallo del rollback para devolver el error original
      }
      throw new InternalServerErrorException('Error al registrar el prestamo: ' + error.message);
    }
    return data as Prestamo;
  }

  /** Devuelve el historial completo de prestamos (mas recientes primero). */
  async listar(): Promise<Prestamo[]> {
    const { data, error } = await this.supabase
      .from('prestamos')
      .select('*')
      .order('fecha_prestamo', { ascending: false });

    if (error) {
      throw new InternalServerErrorException('Error al consultar prestamos: ' + error.message);
    }
    return (data ?? []) as Prestamo[];
  }

  /** Marca un prestamo como DEVUELTO y libera el libro en el ms de Libros. */
  async devolver(id: string): Promise<Prestamo> {
    // 1. Buscar el prestamo
    const { data: prestamo, error: errorBusqueda } = await this.supabase
      .from('prestamos')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (errorBusqueda) {
      throw new InternalServerErrorException('Error al consultar el prestamo: ' + errorBusqueda.message);
    }
    if (!prestamo) {
      throw new NotFoundException(`Prestamo con id ${id} no encontrado`);
    }
    if (prestamo.estado === 'DEVUELTO') {
      throw new ConflictException('El prestamo ya fue devuelto');
    }

    // 2. Liberar el libro en el microservicio de Libros (comunicacion HTTP)
    await this.librosClient.actualizarDisponibilidad(prestamo.libro_id, true);

    // 3. Actualizar el estado del prestamo
    const { data, error } = await this.supabase
      .from('prestamos')
      .update({ estado: 'DEVUELTO' })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new InternalServerErrorException('Error al actualizar el prestamo: ' + error.message);
    }
    return data as Prestamo;
  }
}
