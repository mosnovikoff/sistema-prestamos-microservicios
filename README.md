# Sistema de Préstamos - Arquitectura de Microservicios

Aplicación web basada en microservicios para gestionar usuarios, libros y préstamos.

## Tecnologías

- NestJS (3 microservicios)
- Angular (frontend)
- Supabase (PostgreSQL)
- Docker / Docker Compose

## Estructura

- `backend/usuarios-service`: gestión de usuarios (puerto 3001)
- `backend/libros-service`: gestión de libros (puerto 3002)
- `backend/prestamos-service`: gestión de préstamos (puerto 3003)
- `frontend`: aplicación Angular
