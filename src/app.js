import express from "express";
import cors from "cors";
import morgan from "morgan";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { env } from "./config/environment.js";
import routes from "./routes/index.js";
import { noEncontrado, manejarErrores } from "./middlewares/errorHandler.middleware.js";
import { autenticar } from "./middlewares/auth.middleware.js";
import { servirArchivo } from "./controllers/archivo.controller.js";

const app = express();
app.disable("x-powered-by");
app.use(helmet({ crossOriginResourcePolicy: false }));

// Normaliza la lista de orígenes permitidos: separa por coma, recorta espacios
// y elimina la barra final para comparar correctamente con la cabecera Origin.
function construirOrigenes(clienteUrl) {
  const valor = String(clienteUrl || "").trim();
  if (valor === "*") return "*";
  return valor
    .split(",")
    .map((url) => url.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

const origenesPermitidos = construirOrigenes(env.clientUrl);

app.use(cors({
  origin(origin, callback) {
    // Peticiones sin Origin (Postman, cURL, health checks) siempre se permiten.
    if (!origin) return callback(null, true);
    const normalizado = origin.replace(/\/+$/, "");
    if (origenesPermitidos === "*" || origenesPermitidos.includes(normalizado)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 204
}));

// Asegura que las respuestas varíen según el origen (cachés y proxies).
app.use((req, res, next) => {
  const actual = res.getHeader("Vary");
  if (!actual) res.setHeader("Vary", "Origin");
  else if (!String(actual).includes("Origin")) res.setHeader("Vary", `${actual}, Origin`);
  next();
});

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// Rutas públicas de diagnóstico: no consumen el límite de peticiones.
app.get("/api/health", (req, res) => {
  res.json({ estado: "ok", mensaje: "Backend de análisis nutricionales funcionando." });
});
app.get("/api/config", (req, res) => {
  res.json({ precioPorPrueba: env.precioPorPrueba, moneda: env.moneda });
});

const limiterGeneral = rateLimit({
  windowMs: env.rateLimitVentanaMinutos * 60 * 1000,
  max: env.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: { mensaje: "Demasiadas solicitudes. Espera un momento e inténtalo de nuevo." }
});
const limiterAuth = rateLimit({
  windowMs: env.rateLimitVentanaMinutos * 60 * 1000,
  max: env.rateLimitAuthMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: { mensaje: "Demasiados intentos. Intenta de nuevo más tarde." }
});
app.use("/api/", limiterGeneral);
app.use("/api/auth/", limiterAuth);

// Archivos protegidos: requieren token y validación de propiedad (ver archivo.controller.js).
// Mantiene la misma URL /uploads/:nombre para no romper el frontend.
app.get("/uploads/:nombre", autenticar, servirArchivo);

app.use("/api", routes);

// Frontend compilado (Vite): se sirve desde Backend/public para que la
// aplicación y la API compartan el mismo origen.
const rutaPublica = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "public");
app.use(express.static(rutaPublica));

// Fallback del SPA: cualquier ruta de navegación devuelve index.html.
// Las rutas /api y /uploads conservan sus respuestas JSON.
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api") || req.path.startsWith("/uploads")) return next();
  res.sendFile(path.join(rutaPublica, "index.html"), (error) => {
    if (error) next();
  });
});

app.use(noEncontrado);
app.use(manejarErrores);

export default app;
