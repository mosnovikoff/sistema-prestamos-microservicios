/** Fila de la tabla `libros` (respuesta de la API de Libros) */
export interface Libro {
  id: string;
  titulo: string;
  autor: string;
  disponible: boolean;
  creado_en: string;
}

/** Datos para POST /libros */
export interface NuevoLibro {
  titulo: string;
  autor: string;
}
