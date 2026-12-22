/** Estados posibles de un prestamo (coinciden con la columna estado) */
export type EstadoPrestamo = 'ACTIVO' | 'DEVUELTO';

/** Representa una fila de la tabla `prestamos` */
export interface Prestamo {
  id: string;
  usuario_id: string;
  libro_id: string;
  fecha_prestamo: string;
  estado: EstadoPrestamo;
}
