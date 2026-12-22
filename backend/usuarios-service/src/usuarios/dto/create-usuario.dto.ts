import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';

/** Datos que recibe POST /usuarios */
export class CreateUsuarioDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @MaxLength(100, { message: 'El nombre no puede superar 100 caracteres' })
  nombre!: string;

  @IsEmail({}, { message: 'El email no es válido' })
  @MaxLength(100, { message: 'El email no puede superar 100 caracteres' })
  email!: string;
}
