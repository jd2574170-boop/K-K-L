import multer from "multer";
import path from "path";
import fs from "fs";
import { env } from "../config/environment.js";

const carpeta = path.resolve(process.cwd(), env.uploadDir);
fs.mkdirSync(carpeta, { recursive: true });

const almacenamiento = multer.diskStorage({
  destination: (req, file, cb) => cb(null, carpeta),
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`);
  }
});

const permitidos = new Set(["application/pdf", "image/png", "image/jpeg", "image/webp"]);
const extensionesPermitidas = new Set([".pdf", ".png", ".jpg", ".jpeg", ".webp"]);

export const subirArchivo = multer({
  storage: almacenamiento,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (!permitidos.has(file.mimetype) || !extensionesPermitidas.has(extension)) {
      const error = new Error("Formato no permitido. Usa PDF, PNG, JPG o WEBP.");
      error.status = 400;
      return cb(error);
    }
    cb(null, true);
  }
});
