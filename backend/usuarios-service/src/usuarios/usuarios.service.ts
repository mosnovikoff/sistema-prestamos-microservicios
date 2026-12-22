import {
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE } from '../supabase.provider';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { Usuario } from './interfaces/usuario.interface';

@Injectable()
export class UsuariosService {
  constructor(@Inject(SUPABASE) private readonly supabase: SupabaseClient) {}

  /** Registra un nuevo usuario en la tabla `usuarios`. */
  async crear(dto: CreateUsuarioDto): Promise<Usuario> {
    const { data, error } = await this.supabase
      .from('usuarios')
      .insert({ nombre: dto.nombre, email: dto.email })
      .select()
      .single();

    if (error) {
      // 23505 = violación de UNIQUE (email duplicado)
      if (error.code === '23505') {
        throw new ConflictException('Ya existe un usuario con ese email');
      }
      throw new InternalServerErrorException('Error al registrar el usuario: ' + error.message);
    }
    return data as Usuario;
  }

  /** Devuelve todos los usuarios registrados (más recientes primero). */
  async listar(): Promise<Usuario[]> {
    const { data, error } = await this.supabase
      .from('usuarios')
      .select('*')
      .order('creado_en', { ascending: false });

    if (error) {
      throw new InternalServerErrorException('Error al consultar usuarios: ' + error.message);
    }
    return (data ?? []) as Usuario[];
  }

  /** Busca un usuario por id. Lanza 404 si no existe (validación para Préstamos). */
  async buscarPorId(id: string): Promise<Usuario> {
    const { data, error } = await this.supabase
      .from('usuarios')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw new InternalServerErrorException('Error al consultar el usuario: ' + error.message);
    }
    if (!data) {
      throw new NotFoundException(`Usuario con id ${id} no encontrado`);
    }
    return data as Usuario;
  }
}
