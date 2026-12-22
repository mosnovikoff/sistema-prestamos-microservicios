/** Representa una fila de la tabla `libros` */
export interface Libro {
  id: string;
  titulo: string;
  autor: string;
  disponible: boolean;
  creado_en: string;
}
