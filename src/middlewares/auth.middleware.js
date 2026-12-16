import jwt from "jsonwebtoken";
import Usuario from "../models/usuario.model.js";
import { env } from "../config/environment.js";

export async function autenticar(req, res, next) {
  try {
    const cabecera = req.headers.authorization || "";
    const token = cabecera.startsWith("Bearer ") ? cabecera.slice(7) : null;
    if (!token) return res.status(401).json({ mensaje: "Debes iniciar sesión." });

    const datos = jwt.verify(token, env.jwtSecret);
    const usuario = await Usuario.findById(datos.id);
    if (!usuario || !usuario.activo) {
      return res.status(401).json({ mensaje: "La cuenta no existe o está desactivada." });
    }

    req.usuario = usuario;
    next();
  } catch {
    return res.status(401).json({ mensaje: "Token inválido o vencido." });
  }
}
