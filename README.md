# Sistema de Préstamos - Arquitectura de Microservicios

Aplicación web desarrollada con arquitectura de microservicios para gestionar usuarios, libros y préstamos. Cada microservicio es un proyecto NestJS independiente, con su propia tabla en Supabase y su propio puerto. El microservicio de Préstamos se comunica por HTTP con Usuarios y Libros para validar antes de registrar un préstamo.

## Arquitectura

```
                 +---------------------+
                 |   Frontend Angular  |
                 |  localhost:4200     |
                 +----------+----------+
                            | HTTP (CORS)
        +-------------------+--------------------+
        v                   v                    v
+---------------+   +---------------+   +----------------------+
|   Usuarios    |   |    Libros     |   |      Préstamos       |
|    :3001      |<--+    :3002      |<--+       :3003          |
|               |   |               |   | (valida por HTTP)    |
+-------+-------+   +-------+-------+   +----------+-----------+
        |                   |                      |
        v                   v                      v
    Supabase            Supabase               Supabase
 (tabla usuarios)     (tabla libros)      (tabla prestamos)
```

- Cada microservicio accede **solo** a su propia tabla de Supabase (independencia de datos).
- `prestamos-service` consulta a `usuarios-service` (`GET /usuarios/:id`) y a `libros-service` (`GET /libros/:id` y `PATCH /libros/:id/disponibilidad`) mediante HTTP. En Docker usa los nombres internos `usuarios-service` y `libros-service`; en local usa `localhost`.
- El frontend consume las 3 APIs directamente (sin API gateway) y cada microservicio tiene CORS habilitado.

## Tecnologías

- NestJS 12 (TypeScript) - 3 microservicios
- Angular 22 (signals, componentes standalone) - frontend
- Supabase (PostgreSQL en la nube) - una tabla por microservicio
- Docker + Docker Compose - 4 contenedores
- class-validator / class-transformer - validación de DTOs
- @nestjs/axios - comunicación HTTP entre microservicios
- nginx - sirve el build de Angular

## Estructura del repositorio

```
sistema-prestamos-microservicios/
├── backend/
│   ├── usuarios-service/     # Microservicio de usuarios (puerto 3001)
│   ├── libros-service/       # Microservicio de libros (puerto 3002)
│   └── prestamos-service/    # Microservicio de préstamos (puerto 3003)
├── frontend/                 # Aplicación Angular + Dockerfile + nginx.conf
├── docker-compose.yml        # Orquestación de los 4 contenedores
└── README.md
```

## Base de datos (Supabase)

Cada microservicio usa su propia tabla, creada en el proyecto de Supabase:

| Tabla       | Columnas                                                                                                              |
| ----------- | --------------------------------------------------------------------------------------------------------------------- |
| `usuarios`  | `id` UUID PK, `nombre` VARCHAR(100), `email` VARCHAR(100) UNIQUE, `creado_en` TIMESTAMPTZ                             |
| `libros`    | `id` UUID PK, `titulo` VARCHAR(150), `autor` VARCHAR(100), `disponible` BOOLEAN DEFAULT TRUE, `creado_en` TIMESTAMPTZ |
| `prestamos` | `id` UUID PK, `usuario_id` UUID, `libro_id` UUID, `fecha_prestamo` TIMESTAMPTZ, `estado` VARCHAR(20) DEFAULT 'ACTIVO' |

Las credenciales se leen de variables de entorno (`.env`), que no se suben al repositorio.

## Endpoints

### Usuarios - http://localhost:3001

| Método | Ruta            | Descripción                             | Errores                             |
| ------ | --------------- | --------------------------------------- | ----------------------------------- |
| POST   | `/usuarios`     | Registra un usuario (`nombre`, `email`) | 400 validación, 409 email duplicado |
| GET    | `/usuarios`     | Lista todos los usuarios                |                                     |
| GET    | `/usuarios/:id` | Busca un usuario por UUID               | 400 UUID inválido, 404 no existe    |

### Libros - http://localhost:3002

| Método | Ruta                         | Descripción                                                        | Errores        |
| ------ | ---------------------------- | ------------------------------------------------------------------ | -------------- |
| POST   | `/libros`                    | Registra un libro (`titulo`, `autor`); `disponible` inicia en true | 400 validación |
| GET    | `/libros`                    | Lista todos los libros                                             |                |
| GET    | `/libros/disponibles`        | Lista libros con `disponible = true`                               |                |
| GET    | `/libros/:id`                | Busca un libro por UUID                                            | 400, 404       |
| PATCH  | `/libros/:id/disponibilidad` | Actualiza `disponible` (`true`/`false`)                            | 400, 404       |

### Préstamos - http://localhost:3003

| Método | Ruta                      | Descripción                                         | Errores                                                                                |
| ------ | ------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------------------- |
| POST   | `/prestamos`              | Registra un préstamo (`usuario_id`, `libro_id`)     | 400, 404 usuario/libro no existe, 409 libro no disponible, 503 servicio de apoyo caído |
| GET    | `/prestamos`              | Lista todos los préstamos                           |                                                                                        |
| PATCH  | `/prestamos/:id/devolver` | Marca el préstamo como `DEVUELTO` y libera el libro | 400, 404, 409 ya devuelto                                                              |

Flujo al registrar un préstamo (`POST /prestamos`):

1. Valida por HTTP que el usuario exista en `usuarios-service` (404 si no).
2. Valida por HTTP que el libro exista y esté `disponible` (404/409 si no).
3. Marca el libro como no disponible (`PATCH /libros/:id/disponibilidad`).
4. Inserta el préstamo con estado `ACTIVO` (si falla, revierte el libro a `disponible = true`).

Flujo al devolver (`PATCH /prestamos/:id/devolver`):

1. Busca el préstamo y verifica que no esté ya `DEVUELTO` (409 si lo está).
2. Marca el libro como disponible.
3. Cambia el estado del préstamo a `DEVUELTO`.

## Variables de entorno

Cada backend incluye un `.env.example`; cópialo a `.env` y completa tus credenciales de Supabase:

```env
# backend/usuarios-service/.env  (y equivalente en libros-service)
PORT=3001
SUPABASE_URL=https://<tu-proyecto>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<tu-service-role-key>
```

```env
# backend/prestamos-service/.env
PORT=3003
SUPABASE_URL=https://<tu-proyecto>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<tu-service-role-key>
USUARIOS_SERVICE_URL=http://localhost:3001
LIBROS_SERVICE_URL=http://localhost:3002
```

- `SUPABASE_URL` debe ser la URL base del proyecto.
- `SUPABASE_SERVICE_ROLE_KEY` es la clave secreta (`service_role`); solo se usa en el backend.
- En Docker Compose, `USUARIOS_SERVICE_URL` y `LIBROS_SERVICE_URL` se sobrescriben con los nombres de la red interna (`http://usuarios-service:3001` y `http://libros-service:3002`).

El frontend configura las URLs de las APIs en `frontend/src/environments/environment.ts`:

```ts
export const environment = {
  produccion: false,
  apiUsuarios: "http://localhost:3001",
  apiLibros: "http://localhost:3002",
  apiPrestamos: "http://localhost:3003",
};
```

## Ejecución con Docker (recomendada)

Requisitos: Docker Desktop en ejecución y los 3 archivos `.env` creados con tus credenciales de Supabase.

```powershell
docker compose up -d --build
docker compose ps
```

Luego abre http://localhost:4200.

- `usuarios-service` -> http://localhost:3001
- `libros-service` -> http://localhost:3002
- `prestamos-service` -> http://localhost:3003
- `frontend` (nginx) -> http://localhost:4200 (puerto 80 dentro del contenedor)

Para detener y eliminar los contenedores:

```powershell
docker compose down
```

## Ejecución local (sin Docker)

En 4 terminales distintas:

```powershell
# Terminal 1 - Usuarios
cd backend/usuarios-service
npm install
npm run start:dev      # http://localhost:3001
```

```powershell
# Terminal 2 - Libros
cd backend/libros-service
npm install
npm run start:dev      # http://localhost:3002
```

```powershell
# Terminal 3 - Préstamos
cd backend/prestamos-service
npm install
npm run start:dev      # http://localhost:3003
```

```powershell
# Terminal 4 - Frontend
cd frontend
npm install
npm start              # http://localhost:4200
```

## Despliegue en línea

| Componente         | URL                                                 |
| ------------------ | --------------------------------------------------- |
| Frontend (Vercel)  | https://sistema-prestamos-microservicios.vercel.app |
| Usuarios (Render)  | https://usuarios-service-ni3m.onrender.com          |
| Libros (Render)    | https://libros-service-usez.onrender.com            |
| Préstamos (Render) | https://prestamos-service-uhex.onrender.com         |

- El frontend en Vercel se compila con la configuración `nube` de `angular.json` (`environment.prod.ts`), que apunta a las URLs públicas de Render.
- Los 3 microservicios corren como Web Services de Render (plan Free) y leen sus credenciales desde las variables de entorno configuradas en Render.
- En Render, `prestamos-service` usa `USUARIOS_SERVICE_URL` y `LIBROS_SERVICE_URL` con las URLs públicas de los otros dos servicios y así se comunican por HTTP.
- Los servicios Free de Render se suspenden tras 15 minutos sin actividad; la primera petición puede tardar unos 30–60 segundos en responder.

## Funcionalidades del frontend

- **Usuarios**: formulario para registrar usuarios y tabla con la lista.
- **Libros**: formulario para registrar libros y tabla de libros disponibles.
- **Préstamos**: formulario con selects de usuarios y libros disponibles, historial de préstamos con nombres y títulos, y botón **Devolver** para los préstamos activos.

La interfaz muestra mensajes de error y éxito; los estados se manejan con signals de Angular.

## Notas de diseño

- Las operaciones disponibles son las necesarias para el flujo de la biblioteca: alta y consulta de usuarios/libros, registro y devolución de préstamos.
- Cada microservicio es un proyecto NestJS independiente con su propio `package.json`, `Dockerfile` y variables de entorno.

## Autor

- Mauricio Osnovikoff Delgado - Desarrollo de Aplicaciones Web
