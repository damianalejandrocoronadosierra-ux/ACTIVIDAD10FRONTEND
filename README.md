# Administrador de tareas Frontend

SPA con React, TypeScript, Vite y React Router.
Consume una API REST protegida mediante JWT Bearer.

## Funciones

- Registro, login, restauración de sesión y logout.
- Rutas públicas y protegidas.
- CRUD remoto.
- Búsqueda, filtros, orden y paginación.
- Detalle por identificador.
- Permisos user y admin.
- Pruebas y despliegue estático.

## Instalación

```bash
pnpm install --frozen-lockfile
```

## Desarrollo

1. Copiar `.env.example` como `.env.local`.
2. Confirmar `VITE_API_URL=/api`.
3. Iniciar el Backend en localhost:3000.
4. Ejecutar `pnpm dev` y abrir http://localhost:5173.

## Verificación

```bash
pnpm verify
```

Ejecuta lint, las nueve pruebas (Vitest y Testing Library) y el build.

## Autenticación y rutas protegidas

- Registro (`POST /api/auth/register`), login (`POST /api/auth/login`) y restauración de identidad (`GET /api/auth/me`).
- El token de acceso se conserva en `sessionStorage` durante la pestaña y se envía como `Authorization: Bearer`.
- `AuthProvider` y `useAuth` comparten la sesión mediante React Context.
- `/tasks` y `/tasks/:taskId` están protegidas con `ProtectedRoute`; `/login` y `/register` solo se muestran a visitantes.
- Un 401 con sesión activa cierra la sesión local; la eliminación solo se muestra al rol `admin` (el Backend responde 403 a otros roles).

## Producción

- Frontend: URL_FRONTEND
- API: URL_BACKEND
- Versión: 1.0.0

Consulta `docs/deployment-configuration.md` y `docs/release-checklist.md`.
La prueba de humo se ejecuta con `FRONTEND_URL` y `BACKEND_URL` y el script `pnpm smoke:production`.
