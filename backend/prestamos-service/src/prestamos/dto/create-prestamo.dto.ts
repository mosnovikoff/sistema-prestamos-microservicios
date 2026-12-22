import { IsUUID } from 'class-validator';

/** Datos que recibe POST /prestamos */
export class CreatePrestamoDto {
  @IsUUID('all', { message: 'usuario_id debe ser un UUID valido' })
  usuario_id!: string;

  @IsUUID('all', { message: 'libro_id debe ser un UUID valido' })
  libro_id!: string;
}
