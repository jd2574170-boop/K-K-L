import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",
  clientUrl: process.env.CLIENT_URL || "*",
  uploadDir: process.env.UPLOAD_DIR || "uploads",
  precioPorPrueba: Number(process.env.PRECIO_POR_PRUEBA) || 15000,
  moneda: process.env.MONEDA || "COP",
  resetTokenMinutos: Number(process.env.RESET_TOKEN_MINUTOS) || 30,
  rateLimitVentanaMinutos: Number(process.env.RATE_LIMIT_VENTANA_MINUTOS) || 15,
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX) || 1000,
  rateLimitAuthMax: Number(process.env.RATE_LIMIT_AUTH_MAX) || 50
};

if (!env.mongoUri) {
  throw new Error("Falta configurar MONGODB_URI en el archivo .env");
}

if (!env.jwtSecret) {
  throw new Error("Falta configurar JWT_SECRET en el archivo .env");
}
