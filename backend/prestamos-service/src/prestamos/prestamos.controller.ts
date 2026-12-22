import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { PrestamosService } from './prestamos.service';
import { CreatePrestamoDto } from './dto/create-prestamo.dto';

@Controller('prestamos')
export class PrestamosController {
  constructor(private readonly prestamosService: PrestamosService) {}

  /** POST /prestamos -> registra un prestamo tras validar usuario y libro */
  @Post()
  crear(@Body() dto: CreatePrestamoDto) {
    return this.prestamosService.crear(dto);
  }

  /** GET /prestamos -> historial de prestamos */
  @Get()
  listar() {
    return this.prestamosService.listar();
  }

  /** PATCH /prestamos/:id/devolver -> marca DEVUELTO y libera el libro */
  @Patch(':id/devolver')
  devolver(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.prestamosService.devolver(id);
  }
}
