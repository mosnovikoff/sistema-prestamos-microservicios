import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

/** Datos que recibe POST /libros */
export class CreateLibroDto {
  @IsString()
  @IsNotEmpty({ message: 'El título es obligatorio' })
  @MaxLength(150, { message: 'El título no puede superar 150 caracteres' })
  titulo!: string;

  @IsString()
  @IsNotEmpty({ message: 'El autor es obligatorio' })
  @MaxLength(100, { message: 'El autor no puede superar 100 caracteres' })
  autor!: string;
}
