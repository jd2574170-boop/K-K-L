import Inconformidad from "../models/inconformidad.model.js";
import Solicitud from "../models/solicitud.model.js";
import { registrarEvento } from "../utils/bitacora.js";
import { obtenerPaginacion, respuestaPaginada } from "../utils/paginacion.js";

export async function crearInconformidad(req, res, next) {
  try {
    const { solicitud: solicitudId, asunto, descripcion } = req.body;
    if (!solicitudId || !asunto || !descripcion) return res.status(400).json({ mensaje: "Solicitud, asunto y descripción son obligatorios." });
    const solicitud = await Solicitud.findById(solicitudId);
    if (!solicitud) return res.status(404).json({ mensaje: "Solicitud no encontrada." });
    if (req.usuario.rol !== "admin" && String(solicitud.cliente) !== String(req.usuario._id)) {
      return res.status(403).json({ mensaje: "No puedes crear una inconformidad para esta solicitud." });
    }
    const inconformidad = await Inconformidad.create({ solicitud: solicitudId, usuario: req.usuario._id, asunto, descripcion });
    await registrarEvento({ usuario: req.usuario._id, accion: "CREAR_INCONFORMIDAD", entidad: "Inconformidad", entidadId: inconformidad._id });
    res.status(201).json({ mensaje: "Inconformidad registrada.", inconformidad });
  } catch (error) { next(error); }
}

export async function listarInconformidades(req, res, next) {
  try {
    const filtro = req.usuario.rol === "admin" ? {} : { usuario: req.usuario._id };
    if (req.query.estado) filtro.estado = req.query.estado;
    const paginacion = obtenerPaginacion(req.query);
    const resultado = await respuestaPaginada(Inconformidad, filtro, paginacion, {
      populate: [
        { path: "usuario", select: "nombre correo" },
        { path: "solicitud", select: "numero estado" }
      ]
    });
    res.json(resultado);
  } catch (error) { next(error); }
}

export async function responderInconformidad(req, res, next) {
  try {
    const { estado, respuesta } = req.body;
    const cambios = {};
    if (estado !== undefined) {
      if (!["abierta", "en_revision", "resuelta", "cerrada"].includes(estado)) return res.status(400).json({ mensaje: "Estado no válido." });
      cambios.estado = estado;
    }
    if (respuesta !== undefined) cambios.respuesta = respuesta;
    if (Object.keys(cambios).length === 0) return res.status(400).json({ mensaje: "Envía un estado o una respuesta." });

    const item = await Inconformidad.findByIdAndUpdate(req.params.id, cambios, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ mensaje: "Inconformidad no encontrada." });
    await registrarEvento({ usuario: req.usuario._id, accion: "RESPONDER_INCONFORMIDAD", entidad: "Inconformidad", entidadId: item._id, detalle: cambios.estado || "" });
    res.json({ mensaje: "Inconformidad actualizada.", inconformidad: item });
  } catch (error) { next(error); }
}
