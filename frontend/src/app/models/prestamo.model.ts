/** Estados posibles de un prestamo */
export type EstadoPrestamo = 'ACTIVO' | 'DEVUELTO';

/** Fila de la tabla `prestamos` (respuesta de la API de Prestamos) */
export interface Prestamo {
  id: string;
  usuario_id: string;
  libro_id: string;
  fecha_prestamo: string;
  estado: EstadoPrestamo;
}

/** Datos para POST /prestamos */
export interface NuevoPrestamo {
  usuario_id: string;
  libro_id: string;
}
