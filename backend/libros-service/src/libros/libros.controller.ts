import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { LibrosService } from './libros.service';
import { CreateLibroDto } from './dto/create-libro.dto';
import { UpdateDisponibilidadDto } from './dto/update-disponibilidad.dto';

@Controller('libros')
export class LibrosController {
  constructor(private readonly librosService: LibrosService) {}

  /** POST /libros -> registra un libro */
  @Post()
  crear(@Body() dto: CreateLibroDto) {
    return this.librosService.crear(dto);
  }

  /** GET /libros/disponibles -> lista solo los libros disponibles */
  @Get('disponibles')
  listarDisponibles() {
    return this.librosService.listarDisponibles();
  }

  /** GET /libros -> lista todos los libros */
  @Get()
  listarTodos() {
    return this.librosService.listarTodos();
  }

  /** GET /libros/:id -> obtiene un libro por id (validación para Préstamos) */
  @Get(':id')
  buscarPorId(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.librosService.buscarPorId(id);
  }

  /** PATCH /libros/:id/disponibilidad -> actualiza disponible (lo usa Préstamos) */
  @Patch(':id/disponibilidad')
  actualizarDisponibilidad(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateDisponibilidadDto,
  ) {
    return this.librosService.actualizarDisponibilidad(id, dto);
  }
}
