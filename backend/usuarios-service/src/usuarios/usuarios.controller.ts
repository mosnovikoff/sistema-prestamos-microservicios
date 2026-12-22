import { Body, Controller, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';

@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  /** POST /usuarios -> registra un usuario */
  @Post()
  crear(@Body() dto: CreateUsuarioDto) {
    return this.usuariosService.crear(dto);
  }

  /** GET /usuarios -> lista todos los usuarios registrados */
  @Get()
  listar() {
    return this.usuariosService.listar();
  }

  /** GET /usuarios/:id -> obtiene un usuario por id (validación para Préstamos) */
  @Get(':id')
  buscarPorId(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.usuariosService.buscarPorId(id);
  }
}
