import {
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE } from '../supabase.provider';
import { CreateLibroDto } from './dto/create-libro.dto';
import { UpdateDisponibilidadDto } from './dto/update-disponibilidad.dto';
import { Libro } from './interfaces/libro.interface';

@Injectable()
export class LibrosService {
  constructor(@Inject(SUPABASE) private readonly supabase: SupabaseClient) {}

  /** Registra un nuevo libro. `disponible` queda en true por defecto en la BD. */
  async crear(dto: CreateLibroDto): Promise<Libro> {
    const { data, error } = await this.supabase
      .from('libros')
      .insert({ titulo: dto.titulo, autor: dto.autor })
      .select()
      .single();

    if (error) {
      throw new InternalServerErrorException('Error al registrar el libro: ' + error.message);
    }
    return data as Libro;
  }

  /** Devuelve todos los libros (disponibles y no disponibles). */
  async listarTodos(): Promise<Libro[]> {
    const { data, error } = await this.supabase
      .from('libros')
      .select('*')
      .order('creado_en', { ascending: false });

    if (error) {
      throw new InternalServerErrorException('Error al consultar libros: ' + error.message);
    }
    return (data ?? []) as Libro[];
  }

  /** Devuelve solo los libros con disponible = true. */
  async listarDisponibles(): Promise<Libro[]> {
    const { data, error } = await this.supabase
      .from('libros')
      .select('*')
      .eq('disponible', true)
      .order('creado_en', { ascending: false });

    if (error) {
      throw new InternalServerErrorException('Error al consultar libros: ' + error.message);
    }
    return (data ?? []) as Libro[];
  }

  /** Busca un libro por id. Lanza 404 si no existe (lo usa el microservicio de Préstamos). */
  async buscarPorId(id: string): Promise<Libro> {
    const { data, error } = await this.supabase
      .from('libros')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw new InternalServerErrorException('Error al consultar el libro: ' + error.message);
    }
    if (!data) {
      throw new NotFoundException(`Libro con id ${id} no encontrado`);
    }
    return data as Libro;
  }

  /** Actualiza la disponibilidad de un libro (lo usa el microservicio de Préstamos). */
  async actualizarDisponibilidad(id: string, dto: UpdateDisponibilidadDto): Promise<Libro> {
    const { data, error } = await this.supabase
      .from('libros')
      .update({ disponible: dto.disponible })
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) {
      throw new InternalServerErrorException('Error al actualizar disponibilidad: ' + error.message);
    }
    if (!data) {
      throw new NotFoundException(`Libro con id ${id} no encontrado`);
    }
    return data as Libro;
  }
}
