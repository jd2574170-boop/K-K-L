import path from "path";
import fs from "fs";
import Solicitud from "../models/solicitud.model.js";
import Pago from "../models/pago.model.js";
import Resultado from "../models/resultado.model.js";
import { env } from "../config/environment.js";

const carpeta = path.resolve(process.cwd(), env.uploadDir);

export async function servirArchivo(req, res, next) {
  try {
    const nombre = path.basename(req.params.nombre || "");
    if (!nombre || nombre.includes("..")) {
      return res.status(400).json({ mensaje: "Nombre de archivo no válido." });
    }
    const rutaFisica = path.join(carpeta, nombre);
    if (!fs.existsSync(rutaFisica)) {
      return res.status(404).json({ mensaje: "Archivo no encontrado." });
    }

    if (req.usuario.rol === "admin") return res.sendFile(rutaFisica);

    const usuarioId = String(req.usuario._id);

    const solicitudPropia = await Solicitud.findOne({
      cliente: req.usuario._id,
      $or: [
        { "documentos.nombreArchivo": nombre },
        { "mensajes.archivo": nombre }
      ]
    }).select("_id");
    if (solicitudPropia) return res.sendFile(rutaFisica);

    const pagoPropio = await Pago.findOne({
      usuario: req.usuario._id,
      $or: [
        { "comprobante.nombreArchivo": nombre }
      ]
    }).select("_id");
    if (pagoPropio) return res.sendFile(rutaFisica);

    const solicitudes = await Solicitud.find({ cliente: req.usuario._id }).select("_id");
    const resultadoPropio = await Resultado.findOne({
      solicitud: { $in: solicitudes.map((s) => s._id) },
      $or: [
        { "archivo.nombreArchivo": nombre }
      ],
      disponible: true
    }).select("_id");
    if (resultadoPropio) return res.sendFile(rutaFisica);

    const docEnSolicitudVisible = await Solicitud.findOne({
      "documentos.nombreArchivo": nombre,
      "documentos.subidoPor": req.usuario._id
    }).select("_id");
    if (docEnSolicitudVisible) return res.sendFile(rutaFisica);

    return res.status(403).json({ mensaje: "No tienes permiso para ver este archivo." });
  } catch (error) {
    next(error);
  }
}
