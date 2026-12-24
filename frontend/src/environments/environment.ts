/** Configuracion de entorno para desarrollo local (ng serve) */
export const environment = {
  produccion: false,
  // URLs de los 3 microservicios NestJS
  apiUsuarios: 'http://localhost:3001',
  apiLibros: 'http://localhost:3002',
  apiPrestamos: 'http://localhost:3003',
};
