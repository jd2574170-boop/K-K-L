# Backend — Plataforma de análisis nutricionales

Backend desarrollado con **Node.js, Express y MongoDB (Mongoose)** para gestionar usuarios, muestras, solicitudes, análisis, pagos, mensajes, documentos, resultados, inconformidades y bitácora.

## Requisitos
- Node.js 18 o superior
- MongoDB local o MongoDB Atlas

## Instalación
1. Abre una terminal dentro de esta carpeta.
2. Ejecuta `npm install`.
3. Copia `.env.example` como `.env` y configura las variables.
4. Ejecuta `npm run dev`.

El servidor estará disponible en `http://localhost:3000`.

## Variables de entorno
| Variable | Descripción |
|----------|-------------|
| `PORT` | Puerto del servidor (por defecto 3000). |
| `MONGODB_URI` | Cadena de conexión a MongoDB. |
| `JWT_SECRET` | Secreto para firmar los tokens. **Cámbialo en producción.** |
| `JWT_EXPIRES_IN` | Vigencia del token (por defecto `1d`). |
| `CLIENT_URL` | Orígenes permitidos por CORS, separados por coma. |
| `UPLOAD_DIR` | Carpeta de archivos (por defecto `uploads`). |
| `PRECIO_POR_MUESTRA` | Precio por muestra para usuarios externos. |
| `MONEDA` | Moneda mostrada por el frontend (por defecto `USD`). |
| `RESET_TOKEN_MINUTOS` | Vigencia del token de recuperación de contraseña. |
| `RATE_LIMIT_VENTANA_MINUTOS` | Ventana del límite de peticiones, en minutos (por defecto 15). |
| `RATE_LIMIT_MAX` | Máximo de peticiones por IP y ventana para toda la API (por defecto 1000). |
| `RATE_LIMIT_AUTH_MAX` | Máximo de peticiones por IP y ventana para autenticación (por defecto 50). |
| `ADMIN_*` | Datos para crear el administrador inicial. |

## Scripts
- `npm run dev` — servidor con recarga automática.
- `npm start` — servidor en modo normal.
- `npm run seed:admin` — crea o promueve el administrador definido en `.env`.
- `npm run seed:demo` — crea admin, categorías, parámetros y clientes de demostración.

## Autenticación
Después de iniciar sesión envía el token en las rutas protegidas:
`Authorization: Bearer TOKEN`

## CORS
`CLIENT_URL` define los orígenes permitidos, separados por coma. Se recortan los espacios
y las barras finales, y se admite `*` como comodín.
```
CLIENT_URL=http://localhost:9000,http://localhost:5173
```
Las peticiones sin cabecera `Origin` (Postman, cURL) siempre se permiten. Si cambias el
puerto del frontend, agrégalo aquí y reinicia el backend.

## Límite de peticiones
Para proteger la API se aplica un límite por IP (`express-rate-limit`) configurable con
`RATE_LIMIT_VENTANA_MINUTOS`, `RATE_LIMIT_MAX` y `RATE_LIMIT_AUTH_MAX`. Las rutas
`GET /api/health` y `GET /api/config` están exentas. Si varios usuarios comparten la misma
IP (por ejemplo una red institucional con NAT), sube `RATE_LIMIT_MAX` antes de la demostración.

## Rutas principales
### Autenticación
- `POST /api/auth/registro`
- `POST /api/auth/login`
- `GET /api/auth/perfil`
- `PATCH /api/auth/perfil`
- `PATCH /api/auth/password`
- `POST /api/auth/recuperar`
- `POST /api/auth/restablecer/:token`

### Catálogo
- `GET /api/parametros` · `GET /api/parametros/:id`
- `POST/PATCH/DELETE /api/parametros` (admin)
- `GET /api/categorias` · `POST/PATCH/DELETE /api/categorias` (admin)

### Muestras
- `GET, POST /api/muestras`
- `GET, PATCH, DELETE /api/muestras/:id`

### Solicitudes
- `GET, POST /api/solicitudes`
- `GET /api/solicitudes/:id`
- `PATCH /api/solicitudes/:id/estado` (admin, con transiciones válidas)
- `POST /api/solicitudes/:id/mensajes`
- `POST /api/solicitudes/:id/documentos` (campo `archivo`; PDF/PNG/JPG/WEBP, 5 MB)
- `POST /api/solicitudes/:id/pago` (campo `comprobante`; bloquea duplicados)

### Pagos, resultados e inconformidades
- `GET /api/pagos` · `PATCH /api/pagos/:id/revision` (admin)
- `GET, POST /api/resultados` (POST solo admin) · `GET /api/resultados/:id`
- `PATCH /api/resultados/:id/disponibilidad` (admin)
- `GET, POST /api/inconformidades` · `PATCH /api/inconformidades/:id` (admin)

### Administración
- `GET /api/usuarios`, `GET /api/usuarios/:id`, `PATCH /api/usuarios/:id` (admin)
- `GET /api/bitacora` (admin)
- `GET /api/health`, `GET /api/config`

## Paginación
Los listados aceptan `?pagina=1&limite=10` y devuelven:
```json
{ "datos": [], "total": 0, "pagina": 1, "totalPaginas": 1 }
```

## Roles y reglas
- `tipoUsuario interno`: usuario del SENA, servicio sin costo.
- `tipoUsuario externo`: pago por muestra.
- `rol cliente | admin`: el admin gestiona el proceso.
- Estados: `recibida → en_revision → en_proceso → finalizada`, con `pendiente_pago`, `pago_en_revision`, `requiere_informacion` y `rechazada` según corresponda.
- Solo se puede finalizar una solicitud cuando existe un resultado **habilitado**.

## Archivos
Se guardan en `uploads/` y se sirven por `GET /uploads/:nombre`, que exige token y valida que el archivo sea tuyo o que seas admin.
Para consumirlos desde el navegador deben descargarse con `fetch` + `blob` (no con `<img src>` directo).
En producción se recomienda almacenamiento dedicado (S3 o similar).

## Frontend compilado
Si la carpeta `public/` existe en la raíz del backend, Express sirve el build de Vite
en `GET /` y devuelve `index.html` como fallback para las rutas de navegación.
Las rutas `/api` y `/uploads` conservan su comportamiento JSON.

Para generar ese build desde la raíz del proyecto:
```bash
npm run build:server
```
El resultado queda en `Backend/public` y se sirve en `http://localhost:3000`.

## Primer administrador
1. Configura `ADMIN_CORREO` y `ADMIN_PASSWORD` en `.env`.
2. Ejecuta `npm run seed:demo` (o `npm run seed:admin`).
