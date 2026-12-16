import Resultado from "../models/resultado.model.js";
import Solicitud from "../models/solicitud.model.js";
import { registrarEvento } from "../utils/bitacora.js";
import { obtenerPaginacion, respuestaPaginada } from "../utils/paginacion.js";
import { finalizarConResultado } from "../utils/solicitudEstados.js";

export function parseDisponible(valor) {
  if (valor === true || valor === "true" || valor === 1 || valor === "1") return true;
  return false;
}

export async function crearResultado(req, res, next) {
  try {
    const { solicitud: solicitudId, descripcion = "", valores = [], disponible = false } = req.body;
    const solicitud = await Solicitud.findById(solicitudId);
    if (!solicitud) return res.status(404).json({ mensaje: "Solicitud no encontrada." });
    const existe = await Resultado.findOne({ solicitud: solicitudId });
    if (existe) return res.status(409).json({ mensaje: "Esta solicitud ya tiene un resultado. Puedes actualizarlo." });

    const archivo = req.file ? {
      nombreOriginal: req.file.originalname,
      nombreArchivo: req.file.filename,
      ruta: `/uploads/${req.file.filename}`,
      mimetype: req.file.mimetype
    } : undefined;
    let datosValores = valores;
    if (typeof valores === "string") {
      try { datosValores = JSON.parse(valores); } catch { return res.status(400).json({ mensaje: "El campo valores debe ser una lista JSON válida." }); }
    }
    const habilitar = parseDisponible(disponible);

    if (habilitar) {
      const error = finalizarConResultado(solicitud, req.usuario._id);
      if (error) return res.status(400).json({ mensaje: error });
    }

    const resultado = await Resultado.create({
      solicitud: solicitudId, descripcion, valores: datosValores,
      archivo, disponible: habilitar,
      creadoPor: req.usuario._id,
      fechaHabilitacion: habilitar ? new Date() : null
    });
    solicitud.resultado = resultado._id;
    await solicitud.save();
    await registrarEvento({ usuario: req.usuario._id, accion: "CREAR_RESULTADO", entidad: "Resultado", entidadId: resultado._id });
    res.status(201).json({ mensaje: "Resultado registrado.", resultado });
  } catch (error) { next(error); }
}

export async function listarResultados(req, res, next) {
  try {
    let filtro = {};
    if (req.usuario.rol !== "admin") {
      const solicitudes = await Solicitud.find({ cliente: req.usuario._id }).select("_id");
      filtro = { solicitud: { $in: solicitudes.map((s) => s._id) }, disponible: true };
    } else if (req.query.disponible !== undefined) {
      filtro.disponible = parseDisponible(req.query.disponible);
    }
    const paginacion = obtenerPaginacion(req.query);
    const resultado = await respuestaPaginada(Resultado, filtro, paginacion, {
      populate: [{ path: "solicitud", select: "numero cliente estado" }]
    });
    res.json(resultado);
  } catch (error) { next(error); }
}

export async function obtenerResultado(req, res, next) {
  try {
    const resultado = await Resultado.findById(req.params.id).populate("solicitud", "numero cliente estado");
    if (!resultado) return res.status(404).json({ mensaje: "Resultado no encontrado." });
    if (req.usuario.rol !== "admin") {
      if (!resultado.disponible) return res.status(403).json({ mensaje: "El resultado todavía no está disponible." });
      if (String(resultado.solicitud.cliente) !== String(req.usuario._id)) {
        return res.status(403).json({ mensaje: "No puedes consultar este resultado." });
      }
    }
    res.json(resultado);
  } catch (error) { next(error); }
}

export async function habilitarResultado(req, res, next) {
  try {
    const resultado = await Resultado.findById(req.params.id);
    if (!resultado) return res.status(404).json({ mensaje: "Resultado no encontrado." });
    const habilitar = parseDisponible(req.body.disponible);

    const solicitud = await Solicitud.findById(resultado.solicitud);
    if (habilitar && solicitud) {
      const error = finalizarConResultado(solicitud, req.usuario._id);
      if (error) return res.status(400).json({ mensaje: error });
    }

    resultado.disponible = habilitar;
    resultado.fechaHabilitacion = habilitar ? new Date() : null;
    await resultado.save();
    if (solicitud) await solicitud.save();

    await registrarEvento({ usuario: req.usuario._id, accion: "CAMBIAR_DISPONIBILIDAD_RESULTADO", entidad: "Resultado", entidadId: resultado._id });
    res.json({ mensaje: "Disponibilidad actualizada.", resultado });
  } catch (error) { next(error); }
}
