# Clinica Management — Fase 1

Backend de referencia para cumplir la **Fase 1** del proyecto (API + DB + JWT + Roles/Permisos + WebSockets + menú dinámico).

## Requisitos cumplidos
- RDBMS (PostgreSQL por Docker) + `init.sql`
- Modelo E/R (docs/er/er-diagram.md) y arquitectura (docs/architecture.md)
- API REST con patrón MVC (controllers/models/services) y Express
- Autenticación con **JWT**
- **Roles y permisos** dinámicos almacenados en DB, aplicados vía middleware
- **Menú dinámico** generado desde backend con base en permisos del usuario
- Módulos CRUD: pacientes, medicamentos, lotes, empleados, habitaciones, movimientos de inventario, historial clínico (consultas/diagnósticos/exámenes), sucursales
- **WebSocket** (Socket.IO) para estados de habitaciones en tiempo real
- Docker + docker-compose para levantar **PostgreSQL** y **backend**
- Semillas con usuario **admin** y roles por defecto

## Quickstart
1. Copia `.env.example` a `.env` y ajusta valores si es necesario.
2. Levanta servicios:
   ```bash
   docker compose up --build
   ```
3. Ejecuta migraciones/semillas (si usas `init.sql`, se aplica automáticamente al crear el contenedor).

### Credenciales por defecto
- Usuario: `admin@clinica.local`
- Password: `admin123`

## Endpoints principales
- `POST /api/auth/login` → devuelve JWT
- `GET /api/menu` → devuelve menú dinámico según permisos del usuario autenticado
- CRUD (protegidos):
  - `/api/pacientes`
  - `/api/medicamentos`
  - `/api/lotes`
  - `/api/empleados`
  - `/api/habitaciones`
  - `/api/movimientos`
  - `/api/historias`
  - `/api/sucursales`

## WebSockets
- Namespace: `/ws/rooms`
- Evento: `room:update` con payload `{ roomId, estado }`

## Notas
- Este proyecto es una base funcional y educativa; puedes ampliarlo para la Fase 2.
