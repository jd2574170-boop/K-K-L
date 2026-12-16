# Frontend — Vue 3 + Quasar + Vue Router + Pinia

Plantilla base organizada por responsabilidad: cada carpeta tiene una sola
tarea. Incluye login, layout con menu lateral, rutas protegidas, store de sesion
y un cliente HTTP generico listo para consumir cualquier API.

---

## 1. Puesta en marcha

Requisitos: Node.js 18 o superior y npm.

```bash
npm install
npm run dev
```

La aplicacion queda en `http://localhost:5173`.

| Comando           | Que hace                                   |
| ----------------- | ------------------------------------------ |
| `npm run dev`     | Servidor de desarrollo con recarga en vivo |
| `npm run build`   | Compila el proyecto a `/dist`              |
| `npm run preview` | Sirve lo compilado para probarlo           |

---

## 2. Variables de entorno

Copia `.env.example` como `.env` y ajusta los valores:

```
VITE_API_URL=http://localhost:4500/api
VITE_APP_TITULO=Mi Proyecto
```

- En Vite toda variable visible desde el codigo debe empezar por `VITE_`.
- Se leen con `import.meta.env.VITE_API_URL`.
- Al modificar el `.env` hay que reiniciar `npm run dev`.

El login espera un backend con `POST /usuarios/login` que responda
`{ usuario, token }`. Si tu API usa otra ruta o formato, ajusta
`src/views/LoginView.vue`.

---

## 3. Estructura

```
src/
├── assets/         recursos estaticos (imagenes, fuentes)
├── components/     componentes reutilizables
│   └── Encabezados/EncabezadoPagina.vue
├── views/          una pantalla por ruta
├── composables/    logica reutilizable de Composition API (useAlgo)
├── store/          estado global con Pinia (Auth.js, General.js)
├── router/         rutas + proteccion de rutas (index.js)
├── services/       funciones de consumo de la API (get, post, put, del)
├── layouts/        plantilla de la aplicacion (AdminLayout.vue)
├── styles/         variables y estilos globales
├── plugins/        axios y Quasar configurados una sola vez
├── utils/          funciones puras (fechas, validaciones, reglas)
├── App.vue
└── main.js
```

El alias `@` apunta a `src/`, asi que se importa con `@/components/...` en vez
de rutas relativas largas.

---

## 4. Como agregar un modulo

1. Crea la vista en `src/views/MiModuloView.vue`.
2. Registra su ruta en `src/router/index.js` dentro de las hijas de `AdminLayout`.
3. Agrega la opcion en `opcionesMenu` de `src/layouts/AdminLayout.vue`.

Las rutas privadas llevan `meta: { requiereAuth: true }`. El guard del router
redirige al login cuando no hay sesion.
