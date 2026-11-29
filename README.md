# Central En Vivo · Sistema de gestión de transmisiones

Aplicación web de uso interno para una empresa que transmite eventos en vivo. Permite registrar y cotizar transmisiones, asignar al personal, controlar los equipos y kits que salen a terreno y llevar las finanzas de cada transmisión y del mes.

Proyecto del curso Ingeniería de Software, Grupo 3.

## Integrantes

| Integrante | Parte del sistema |
| --- | --- |
| Alonso Barra | Finanzas y auspiciadores |
| Cristóbal Bravo | Personal |
| Alexis Arévalo | Inventario y kits |
|Gabriel Ascencio | Transmisiones y clientes |

## Módulos y roles

| Módulo | Qué hace | Quién lo usa |
| --- | --- | --- |
| Transmisiones y clientes | Registro, cotización, calendario y estados de cada transmisión; ficha de clientes | Dueño |
| Personal | Trabajadores, disponibilidad, asignaciones, asistencia, reemplazos y comisiones | Dueño, Contador |
| Inventario y kits | Equipos, kits, asignación de kits, salidas, retornos, incidentes y reporte mensual | Dueño, Jefe de Área Técnica |
| Finanzas y auspiciadores | Pagos, devolución del adelanto, gastos y rendición, costos fijos, auspiciadores, aportes, rentabilidad y resumen mensual | Dueño, Contador |

El Dueño puede consultar todo. El Contador registra el dinero y el Jefe de Área Técnica maneja el inventario.

## Tecnologías

- **Frontend:** React 19 con Vite, Ant Design 6.7.0 (solo dentro de `components/ui`), React Hook Form con Zod para los formularios y Vitest para las pruebas.
- **Backend:** Node.js con Express 5, Prisma 6.19 sobre PostgreSQL, Zod para validar lo que llega y sesión con cookie (express-session y bcryptjs).

## Cómo correrlo en el computador

Se necesita Node.js 22 o más nuevo y PostgreSQL.

### Backend

```bash
cd backend
npm install
```

1. Copia `backend/.env.example` como `backend/.env` y completa tus datos (conexión a PostgreSQL, clave de sesión y primer usuario).
2. Crea las tablas: `npx prisma migrate dev`. Si npm bloqueó la instalación de Prisma, corre antes `npx prisma generate`.
3. Crea el primer usuario: `npm run crear-usuario`.
4. Opcional, datos de prueba: `npm run datos-prueba`.
5. Inicia el servidor: `npm run dev` (queda en http://localhost:3000).

### Frontend

```bash
cd frontend
npm install
```

1. Copia `frontend/.env.example` como `frontend/.env`.
2. Inicia la página: `npm run dev` y abre la dirección que muestra la terminal.

## Pruebas

| Dónde | Comando | Qué revisa |
| --- | --- | --- |
| `backend` | `npm test` | Reglas de los services y rutas, sin base de datos |
| `frontend` | `npm run test:run` | Esquemas de los formularios y el menú por roles |
| `frontend` | `npm run lint` | Errores de estilo del código |
| `frontend` | `npm run build` | Que la página compile |

## Estructura de carpetas

```text
backend/
  prisma/          schema.prisma y migraciones
  scripts/         crear el primer usuario y cargar datos de prueba
  src/
    routes/        rutas de la API (/api/...)
    middlewares/   sesión, roles, validación con Zod y errores
    controllers/   reciben la petición y responden
    services/      reglas del negocio y consultas con Prisma
    schemas/       reglas de validación con Zod
  tests/           pruebas con node:test
frontend/
  src/
    components/ui/ componentes de pantalla (lo único que usa Ant Design)
    config/        menú por módulos y permisos por rol
    hooks/         useSesion, useFetch y useAccion
    modules/       pantallas de cada módulo
    pages/         inicio de sesión y menú principal
    schemas/       reglas de los formularios con Zod (y sus pruebas en __tests__)
    services/      llamadas a la API (solo aquí se usa fetch)
    utils/         formato de montos y fechas
```

## Servidor

En el servidor de la facultad, nginx entrega el frontend compilado y manda las peticiones a `/api` al backend, que corre en el puerto 3000 con PM2:

1. En `frontend`, copia `.env.production.example` como `.env.production`, corre `npm run build` y copia la carpeta `dist` a `/var/www/isw`.
2. En `backend`, aplica las migraciones con `npx prisma migrate deploy` y reinicia el proceso con PM2.

Si no hay nginx, el backend también puede entregar la página (con `NODE_ENV=production` usa la carpeta `frontend/dist`).
