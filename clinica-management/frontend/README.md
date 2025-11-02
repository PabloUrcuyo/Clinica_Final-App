# Clínica Frontend (Vite + React + TypeScript)

Frontend listo para:
- Autenticación con JWT (login y guard con `ProtectedRoute`).
- Menú dinámico por permisos/roles (`DynamicMenu`) actualizado desde `/me/menu`.
- CRUD genéricos para módulos: Pacientes, Medicamentos, Empleados, Habitaciones y Historial Clínico.
- Interceptores Axios para enviar `Authorization: Bearer <token>`.

## Endpoints esperados

- `POST /auth/login` → `{ token, user: { id, name, roles: string[], permissions: string[] } }`
- `GET /me/menu` → `[{ label, path, permission? }]` (opcional; si no existe, se construye desde `user.permissions`)
- CRUD REST:
  - `/pacientes`
  - `/medicamentos`
  - `/empleados`
  - `/habitaciones`
  - `/historiales`

## Configuración

```bash
npm i
echo "VITE_API_URL=http://localhost:3000/api" > .env
npm run dev
```

## Notas

- Nombres de permisos sugeridos: `view:dashboard`, `crud:*`.
- Para estados en tiempo real (habitaciones), añade un WebSocket en `pages/Habitaciones.tsx`.
