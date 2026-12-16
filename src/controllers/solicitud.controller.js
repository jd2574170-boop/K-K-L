import mongoose from "mongoose";
import Solicitud from "../models/solicitud.model.js";
import Muestra from "../models/muestra.model.js";
import Pago from "../models/pago.model.js";
import Parametro from "../models/parametro.model.js";
import Resultado from "../models/resultado.model.js";
import { env } from "../config/environment.js";
import { registrarEvento } from "../utils/bitacora.js";
import { obtenerPaginacion, respuestaPaginada } from "../utils/paginacion.js";
import { ESTADOS_SOLICITUD, TRANSICIONES, puedeTransicionar, finalizarConResultado } from "../utils/solicitudEstados.js";

function generarNumero(tipo) {
  const aleatorio = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${tipo}-${Date.now()}-${aleatorio}`;
}

// Acepta una lista de ids de parámetros y/o snapshots directos y devuelve el arreglo normalizado.
async function construirAnalisis(analisis) {
  const entradas = analisis.map((item) => {
    if (typeof item === "string") return { id: item };
    if (item && typeof item === "object") {
      const id = item.parametro || item._id || item.id;
      if (id) return { id: String(id) };
      if (item.nombre) return { snapshot: item };
    }
    return null;
  }).filter(Boolean);

  const ids = entradas.filter((e) => e.id).map((e) => e.id);
  if (ids.some((id) => !mongoose.isValidObjectId(id))) {
    return { error: "Uno de los análisis tiene un identificador inválido." };
  }

  const parametros = ids.length ? await Parametro.find({ _id: { $in: ids } }) : [];
  if (parametros.length !== new Set(ids).size) {
    return { error: "Hay análisis seleccionados que no existen." };
  }

  const desdeDb = parametros.map((p) => ({
    parametro: p._id,
    codigo: p.codigo,
    nombre: p.nombre,
    unidad: p.unidad,
    precio: p.precioBase
  }));
  const directos = entradas.filter((e) => e.snapshot).map((e) => ({
    parametro: null,
    codigo: String(e.snapshot.codigo || ""),
    nombre: String(e.snapshot.nombre),
    unidad: String(e.snapshot.unidad || ""),
    precio: Number(e.snapshot.precio) || 0
  }));

  const contenido = [...desdeDb, ...directos];
  if (contenido.length === 0) return { error: "Selecciona al menos un análisis." };
  return { contenido };
}

export async function crearSolicitud(req, res, next) {
  try {
    const { muestras, analisis, observaciones } = req.body;
    if (!Array.isArray(muestras) || muestras.length === 0) {
      return res.status(400).json({ mensaje: "Selecciona al menos una muestra." });
    }
    if (!Array.isArray(analisis) || analisis.length === 0) {
      return res.status(400).json({ mensaje: "Selecciona al menos un análisis." });
    }
    if (!muestras.every((m) => mongoose.isValidObjectId(m))) {
      return res.status(400).json({ mensaje: "Una o más muestras tienen un identificador inválido." });
    }

    const filtroMuestras = { _id: { $in: muestras } };
    if (req.usuario.rol !== "admin") filtroMuestras.propietario = req.usuario._id;
    const muestrasEncontradas = await Muestra.find(filtroMuestras);
    if (muestrasEncontradas.length !== new Set(muestras.map(String)).size) {
      return res.status(400).json({ mensaje: "Hay muestras inexistentes o que no te pertenecen." });
    }

    const analisisNormalizado = await construirAnalisis(analisis);
    if (analisisNormalizado.error) {
      return res.status(400).json({ mensaje: analisisNormalizado.error });
    }

    const valorTotal = req.usuario.tipoUsuario === "interno" ? 0 : analisisNormalizado.contenido.length * env.precioPorPrueba;
    const estado = valorTotal > 0 ? "pendiente_pago" : "recibida";
    const solicitud = await Solicitud.create({
      numero: generarNumero("SOL"),
      cliente: req.usuario._id,
      muestras,
      analisis: analisisNormalizado.contenido,
      observaciones: observaciones || "",
      valorTotal,
      estado,
      historial: [{ estadoAnterior: "", estadoNuevo: estado, observacion: "Solicitud creada", usuario: req.usuario._id }]
    });
    await registrarEvento({ usuario: req.usuario._id, accion: "CREAR_SOLICITUD", entidad: "Solicitud", entidadId: solicitud._id });
    res.status(201).json({ mensaje: "Solicitud creada correctamente.", solicitud });
  } catch (error) { next(error); }
}

export async function listarSolicitudes(req, res, next) {
  try {
    const filtro = {};
    if (req.usuario.rol !== "admin") filtro.cliente = req.usuario._id;
    else if (req.query.cliente) filtro.cliente = req.query.cliente;
    if (req.query.estado) filtro.estado = req.query.estado;
    if (req.query.muestra) filtro.muestras = req.query.muestra;
    if (req.query.desde || req.query.hasta) {
      filtro.createdAt = {};
      if (req.query.desde) filtro.createdAt.$gte = new Date(req.query.desde);
      if (req.query.hasta) filtro.createdAt.$lte = new Date(req.query.hasta);
    }
    if (req.query.buscar) {
      const texto = String(req.query.buscar).trim();
      filtro.$or = [
        { numero: { $regex: texto, $options: "i" } },
        { observaciones: { $regex: texto, $options: "i" } }
      ];
    }

    const paginacion = obtenerPaginacion(req.query);
    const resultado = await respuestaPaginada(Solicitud, filtro, paginacion, {
      populate: [
        { path: "cliente", select: "nombre correo tipoUsuario empresa" },
        { path: "muestras", select: "codigo nombreProducto categoria" }
      ]
    });
    res.json(resultado);
  } catch (error) { next(error); }
}

export async function obtenerSolicitud(req, res, next) {
  try {
    const solicitud = await Solicitud.findById(req.params.id)
      .populate("cliente", "nombre correo tipoUsuario empresa")
      .populate("muestras")
      .populate("mensajes.usuario", "nombre rol")
      .populate("historial.usuario", "nombre rol")
      .populate("resultado");
    if (!solicitud) return res.status(404).json({ mensaje: "Solicitud no encontrada." });
    const clienteId = solicitud.cliente?._id || solicitud.cliente;
    if (req.usuario.rol !== "admin" && String(clienteId) !== String(req.usuario._id)) {
      return res.status(403).json({ mensaje: "No puedes consultar esta solicitud." });
    }
    // Evita elementos nulos si una muestra fue eliminada.
    solicitud.muestras = solicitud.muestras.filter(Boolean);
    res.json(solicitud);
  } catch (error) { next(error); }
}

export async function cambiarEstado(req, res, next) {
  try {
    const { estado, observacion = "" } = req.body;
    if (!ESTADOS_SOLICITUD.includes(estado)) return res.status(400).json({ mensaje: "Estado no válido." });
    const solicitud = await Solicitud.findById(req.params.id);
    if (!solicitud) return res.status(404).json({ mensaje: "Solicitud no encontrada." });

    const anterior = solicitud.estado;
    if (anterior === estado) return res.status(400).json({ mensaje: "La solicitud ya está en ese estado." });
    if (!puedeTransicionar(anterior, estado)) {
      return res.status(400).json({ mensaje: `No se puede pasar de ${anterior} a ${estado}.` });
    }
    if (estado === "finalizada") {
      const resultado = await Resultado.findOne({ solicitud: solicitud._id });
      if (!resultado || !resultado.disponible) {
        return res.status(400).json({ mensaje: "Solo puedes finalizar si hay un resultado disponible." });
      }
      solicitud.resultado = resultado._id;
    }
    solicitud.estado = estado;
    solicitud.historial.push({ estadoAnterior: anterior, estadoNuevo: estado, observacion, usuario: req.usuario._id });
    await solicitud.save();
    await registrarEvento({ usuario: req.usuario._id, accion: "CAMBIAR_ESTADO", entidad: "Solicitud", entidadId: solicitud._id, detalle: `${anterior} -> ${estado}` });
    res.json({ mensaje: "Estado actualizado.", solicitud, transicionesDisponibles: TRANSICIONES[estado] || [] });
  } catch (error) { next(error); }
}

export async function enviarMensaje(req, res, next) {
  try {
    const { texto } = req.body;
    if (!texto || !String(texto).trim()) return res.status(400).json({ mensaje: "El mensaje no puede estar vacío." });
    const solicitud = await Solicitud.findById(req.params.id);
    if (!solicitud) return res.status(404).json({ mensaje: "Solicitud no encontrada." });
    if (req.usuario.rol !== "admin" && String(solicitud.cliente) !== String(req.usuario._id)) {
      return res.status(403).json({ mensaje: "No puedes enviar mensajes en esta solicitud." });
    }
    solicitud.mensajes.push({ usuario: req.usuario._id, texto: String(texto).trim() });
    await solicitud.save();
    await solicitud.populate("mensajes.usuario", "nombre rol");
    res.status(201).json({ mensaje: "Mensaje enviado.", mensajes: solicitud.mensajes });
  } catch (error) { next(error); }
}

export async function adjuntarDocumento(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ mensaje: "Selecciona un archivo PDF o imagen de máximo 5 MB." });
    const solicitud = await Solicitud.findById(req.params.id);
    if (!solicitud) return res.status(404).json({ mensaje: "Solicitud no encontrada." });
    if (req.usuario.rol !== "admin" && String(solicitud.cliente) !== String(req.usuario._id)) {
      return res.status(403).json({ mensaje: "No puedes adjuntar documentos a esta solicitud." });
    }
    solicitud.documentos.push({
      nombreOriginal: req.file.originalname,
      nombreArchivo: req.file.filename,
      ruta: `/uploads/${req.file.filename}`,
      mimetype: req.file.mimetype,
      tamano: req.file.size,
      subidoPor: req.usuario._id
    });
    await solicitud.save();
    res.status(201).json({ mensaje: "Documento adjuntado.", documentos: solicitud.documentos });
  } catch (error) { next(error); }
}

export async function registrarPago(req, res, next) {
  try {
    const { metodo, referencia = "" } = req.body;
    const solicitud = await Solicitud.findById(req.params.id);
    if (!solicitud) return res.status(404).json({ mensaje: "Solicitud no encontrada." });
    if (req.usuario.rol !== "admin" && String(solicitud.cliente) !== String(req.usuario._id)) {
      return res.status(403).json({ mensaje: "No puedes registrar pagos en esta solicitud." });
    }
    if (req.usuario.tipoUsuario === "interno" && req.usuario.rol !== "admin") {
      return res.status(400).json({ mensaje: "Los usuarios internos no deben pagar por el servicio." });
    }
    if (!["transferencia", "tarjeta", "efectivo", "otro"].includes(metodo)) {
      return res.status(400).json({ mensaje: "Método de pago no válido." });
    }
    if (solicitud.valorTotal <= 0) return res.status(400).json({ mensaje: "Esta solicitud no tiene un valor pendiente de pago." });
    const pagoExistente = await Pago.findOne({ solicitud: solicitud._id, estado: { $in: ["pendiente", "aprobado"] } });
    if (pagoExistente) {
      return res.status(409).json({ mensaje: pagoExistente.estado === "aprobado" ? "Esta solicitud ya tiene un pago aprobado." : "Ya hay un pago pendiente de revisión para esta solicitud." });
    }
    if (solicitud.estado !== "pendiente_pago") {
      return res.status(400).json({
        mensaje: `Solo puedes registrar un pago cuando la solicitud está pendiente de pago (estado actual: ${solicitud.estado}).`
      });
    }
    if (req.file) {
      solicitud.documentos.push({
        nombreOriginal: req.file.originalname,
        nombreArchivo: req.file.filename,
        ruta: `/uploads/${req.file.filename}`,
        mimetype: req.file.mimetype,
        tamano: req.file.size,
        subidoPor: req.usuario._id
      });
      await solicitud.save();
    }
    const pago = await Pago.create({
      solicitud: solicitud._id,
      usuario: solicitud.cliente,
      valor: solicitud.valorTotal,
      metodo,
      referencia,
      comprobante: req.file ? {
        nombreOriginal: req.file.originalname,
        nombreArchivo: req.file.filename,
        ruta: `/uploads/${req.file.filename}`,
        mimetype: req.file.mimetype
      } : undefined
    });
    const anterior = solicitud.estado;
    solicitud.estado = "pago_en_revision";
    solicitud.historial.push({ estadoAnterior: anterior, estadoNuevo: solicitud.estado, observacion: "Pago registrado y pendiente de verificación", usuario: req.usuario._id });
    await solicitud.save();
    res.status(201).json({ mensaje: "Pago registrado y pendiente de revisión.", pago });
  } catch (error) { next(error); }
}

export { finalizarConResultado };
