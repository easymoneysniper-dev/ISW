# Frontend · Central En Vivo

Página web del sistema, hecha con React 19 y Vite. Las instrucciones completas para correr todo el proyecto están en el [README principal](../README.md).

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Inicia la página en modo desarrollo |
| `npm run build` | Compila la página en `dist/` |
| `npm run preview` | Muestra la versión compilada |
| `npm run lint` | Revisa el código con ESLint |
| `npm run test:run` | Corre las pruebas con Vitest |

## Reglas del código

- Ant Design solo se usa dentro de `src/components/ui`. Las pantallas usan esos componentes (Boton, Card, Campo, DataTable, Alerta, etc.).
- Las pantallas cargan datos con `useFetch` y guardan con `useAccion`. Solo `src/services` llama a la API.
- Los formularios usan React Hook Form con un esquema de Zod en `src/schemas`, y cada esquema tiene sus pruebas en `src/schemas/__tests__`.
- No se usan estilos en línea: las clases comunes están en `src/index.css`.

## Variables de entorno

- `.env.example`: copiar como `.env` para trabajar en el computador (`VITE_API_URL=http://localhost:3000/api`).
- `.env.production.example`: copiar como `.env.production` en el servidor (`VITE_API_URL=/api`).
