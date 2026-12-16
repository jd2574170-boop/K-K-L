import mongoose from "mongoose";
import {
  listarOrdenes,
  obtenerOrdenPorId,
  crearOrden,
  guardarOrden,
  buscarMuestras,
  buscarParametros,
  buscarResultadoDisponible,
  buscarPagoActivo,
  crearPago
} from "../repositories/order.repository.js";
import { env } from "../config/environment.js";
import { registrarEvento } from "../utils/bitacora.js";
import { ESTADOS_SOLICITUD, TRANSICIONES, puedeTransicionar } from "../utils/solicitudEstados.js";

function fallo(mensaje, status = 400) {
  const error = new Error(mensaje);
  error.status = status;
  return error;
}

function generarNumero(tipo) {
  const aleatorio = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${tipo}-${Date.now()}-${aleatorio}`;
}

/** Acepta ids de parámetros o snapshots directos y devuelve el arreglo normalizado. */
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

  const ids = entradas.filter((entrada) => entrada.id).map((entrada) => entrada.id);
  if (ids.some((id) => !mongoose.isValidObjectId(id))) {
    return { error: "Uno de los análisis tiene un identificador inválido." };
  }

  const parametros = ids.length ? await buscarParametros(ids) : [];
  if (parametros.length !== new Set(ids).size) {
    return { error: "Hay análisis seleccionados que no existen." };
  }

  const desdeDb = parametros.map((parametro) => ({
    parametro: parametro._id,
    codigo: parametro.codigo,
    nombre: parametro.nombre,
    unidad: parametro.unidad,
    precio: parametro.precioBase
  }));
  const directos = entradas.filter((entrada) => entrada.snapshot).map((entrada) => ({
    parametro: null,
    codigo: String(entrada.snapshot.codigo || ""),
    nombre: String(entrada.snapshot.nombre),
    unidad: String(entrada.snapshot.unidad || ""),
    precio: Number(entrada.snapshot.precio) || 0
  }));

  const contenido = [...desdeDb, ...directos];
  if (contenido.length === 0) return { error: "Selecciona al menos un análisis." };
  return { contenido };
}

function clienteId(orden) {
  const cliente = orden.cliente;
  return cliente && cliente._id ? cliente._id : cliente;
}

function esPropietario(orden, usuario) {
  return usuario.rol === "admin" || String(clienteId(orden)) === String(usuario._id);
}

function datosDocumento(archivo, usuario) {
  return {
    nombreOriginal: archivo.originalname,
    nombreArchivo: archivo.filename,
    ruta: `/uploads/${archivo.filename}`,
    mimetype: archivo.mimetype,
    tamano: archivo.size,
    subidoPor: usuario._id
  };
}

export async function crear(datos, usuario) {
  const { muestras, analisis, observaciones } = datos;
  if (!Array.isArray(muestras) || muestras.length === 0) throw fallo("Selecciona al menos una muestra.");
  if (!Array.isArray(analisis) || analisis.length === 0) throw fallo("Selecciona al menos un análisis.");
  if (!muestras.every((muestra) => mongoose.isValidObjectId(muestra))) {
    throw fallo("Una o más muestras tienen un identificador inválido.");
  }

  const propietario = usuario.rol === "admin" ? null : usuario._id;
  const muestrasEncontradas = await buscarMuestras(muestras, propietario);
  if (muestrasEncontradas.length !== new Set(muestras.map(String)).size) {
    throw fallo("Hay muestras inexistentes o que no te pertenecen.");
  }

  const analisisNormalizado = await construirAnalisis(analisis);
  if (analisisNormalizado.error) throw fallo(analisisNormalizado.error);

  const valorTotal = usuario.tipoUsuario === "interno"
    ? 0
    : analisisNormalizado.contenido.length * env.precioPorPrueba;
  const estado = valorTotal > 0 ? "pendiente_pago" : "recibida";

  const orden = await crearOrden({
    numero: generarNumero("SOL"),
    cliente: usuario._id,
    muestras,
    analisis: analisisNormalizado.contenido,
    observaciones: observaciones || "",
    valorTotal,
    estado,
    historial: [{
      estadoAnterior: "",
      estadoNuevo: estado,
      observacion: "Solicitud creada",
      usuario: usuario._id
    }]
  });
  await registrarEvento({
    usuario: usuario._id, accion: "CREAR_SOLICITUD", entidad: "Solicitud", entidadId: orden._id
  });
  return orden;
}

export async function listar(query = {}, usuario = null) {
  return listarOrdenes(query, usuario);
}

export async function obtener(id, usuario) {
  const orden = await obtenerOrdenPorId(id);
  if (!orden) throw fallo("Solicitud no encontrada.", 404);
  if (!esPropietario(orden, usuario)) throw fallo("No puedes consultar esta solicitud.", 403);
  orden.muestras = orden.muestras.filter(Boolean);
  return orden;
}

export async function cambiarEstado(id, datos, usuario) {
  const { estado, observacion = "" } = datos;
  if (!ESTADOS_SOLICITUD.includes(estado)) throw fallo("Estado no válido.");

  const orden = await obtenerOrdenPorId(id);
  if (!orden) throw fallo("Solicitud no encontrada.", 404);

  const anterior = orden.estado;
  if (anterior === estado) throw fallo("La solicitud ya está en ese estado.");
  if (!puedeTransicionar(anterior, estado)) {
    throw fallo(`No se puede pasar de ${anterior} a ${estado}.`);
  }
  if (estado === "finalizada") {
    const resultado = await buscarResultadoDisponible(orden._id);
    if (!resultado || !resultado.disponible) {
      throw fallo("Solo puedes finalizar si hay un resultado disponible.");
    }
    orden.resultado = resultado._id;
  }

  orden.estado = estado;
  orden.historial.push({
    estadoAnterior: anterior,
    estadoNuevo: estado,
    observacion,
    usuario: usuario._id
  });
  await guardarOrden(orden);
  await registrarEvento({
    usuario: usuario._id,
    accion: "CAMBIAR_ESTADO",
    entidad: "Solicitud",
    entidadId: orden._id,
    detalle: `${anterior} -> ${estado}`
  });
  return { orden, transicionesDisponibles: TRANSICIONES[estado] || [] };
}

export async function enviarMensaje(id, texto, usuario) {
  if (!texto || !String(texto).trim()) throw fallo("El mensaje no puede estar vacío.");
  const orden = await obtenerOrdenPorId(id);
  if (!orden) throw fallo("Solicitud no encontrada.", 404);
  if (!esPropietario(orden, usuario)) throw fallo("No puedes enviar mensajes en esta solicitud.", 403);

  orden.mensajes.push({ usuario: usuario._id, texto: String(texto).trim() });
  await guardarOrden(orden);
  await orden.populate("mensajes.usuario", "nombre rol");
  return orden.mensajes;
}

export async function adjuntarDocumento(id, archivo, usuario) {
  if (!archivo) throw fallo("Selecciona un archivo PDF o imagen de máximo 5 MB.");
  const orden = await obtenerOrdenPorId(id);
  if (!orden) throw fallo("Solicitud no encontrada.", 404);
  if (!esPropietario(orden, usuario)) throw fallo("No puedes adjuntar documentos a esta solicitud.", 403);

  orden.documentos.push(datosDocumento(archivo, usuario));
  await guardarOrden(orden);
  return orden.documentos;
}

export async function registrarPago(id, datos, archivo, usuario) {
  const { metodo, referencia = "" } = datos;
  const orden = await obtenerOrdenPorId(id);
  if (!orden) throw fallo("Solicitud no encontrada.", 404);
  if (!esPropietario(orden, usuario)) throw fallo("No puedes registrar pagos en esta solicitud.", 403);
  if (usuario.tipoUsuario === "interno" && usuario.rol !== "admin") {
    throw fallo("Los usuarios internos no deben pagar por el servicio.");
  }
  if (!["transferencia", "tarjeta", "efectivo", "otro"].includes(metodo)) {
    throw fallo("Método de pago no válido.");
  }
  if (orden.valorTotal <= 0) throw fallo("Esta solicitud no tiene un valor pendiente de pago.");

  const pagoExistente = await buscarPagoActivo(orden._id);
  if (pagoExistente) {
    const mensaje = pagoExistente.estado === "aprobado"
      ? "Esta solicitud ya tiene un pago aprobado."
      : "Ya hay un pago pendiente de revisión para esta solicitud.";
    throw fallo(mensaje, 409);
  }
  if (orden.estado !== "pendiente_pago") {
    throw fallo(`Solo puedes registrar un pago cuando la solicitud está pendiente de pago (estado actual: ${orden.estado}).`);
  }

  if (archivo) {
    orden.documentos.push(datosDocumento(archivo, usuario));
    await guardarOrden(orden);
  }

  const pago = await crearPago({
    solicitud: orden._id,
    usuario: clienteId(orden),
    valor: orden.valorTotal,
    metodo,
    referencia,
    comprobante: archivo ? {
      nombreOriginal: archivo.originalname,
      nombreArchivo: archivo.filename,
      ruta: `/uploads/${archivo.filename}`,
      mimetype: archivo.mimetype
    } : undefined
  });

  const anterior = orden.estado;
  orden.estado = "pago_en_revision";
  orden.historial.push({
    estadoAnterior: anterior,
    estadoNuevo: orden.estado,
    observacion: "Pago registrado y pendiente de verificación",
    usuario: usuario._id
  });
  await guardarOrden(orden);
  return pago;
}

export default {
  crear,
  listar,
  obtener,
  cambiarEstado,
  enviarMensaje,
  adjuntarDocumento,
  registrarPago
};
