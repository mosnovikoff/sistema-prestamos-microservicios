import { IsBoolean } from 'class-validator';

/** Datos que recibe PATCH /libros/:id/disponibilidad */
export class UpdateDisponibilidadDto {
  @IsBoolean({ message: 'El campo disponible debe ser booleano (true o false)' })
  disponible!: boolean;
}
