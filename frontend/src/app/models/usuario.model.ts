/** Fila de la tabla `usuarios` (respuesta de la API de Usuarios) */
export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  creado_en: string;
}

/** Datos para POST /usuarios */
export interface NuevoUsuario {
  nombre: string;
  email: string;
}
