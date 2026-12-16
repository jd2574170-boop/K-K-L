import Solicitud from "../models/order.model.js";
import Muestra from "../models/muestra.model.js";
import Parametro from "../models/parametro.model.js";
import Pago from "../models/pago.model.js";
import Resultado from "../models/resultado.model.js";
import { obtenerPaginacion, respuestaPaginada } from "../utils/paginacion.js";

export function construirFiltroOrdenes(query = {}, usuario = null) {
  const filtro = {};
  if (usuario && usuario.rol !== "admin") filtro.cliente = usuario._id;
  else if (usuario && query.cliente) filtro.cliente = query.cliente;
  if (query.estado) filtro.estado = query.estado;
  if (query.muestra) filtro.muestras = query.muestra;
  if (query.desde || query.hasta) {
    filtro.createdAt = {};
    if (query.desde) filtro.createdAt.$gte = new Date(query.desde);
    if (query.hasta) filtro.createdAt.$lte = new Date(query.hasta);
  }
  if (query.buscar) {
    const texto = String(query.buscar).trim();
    filtro.$or = [
      { numero: { $regex: texto, $options: "i" } },
      { observaciones: { $regex: texto, $options: "i" } }
    ];
  }
  return filtro;
}

export async function listarOrdenes(query = {}, usuario = null) {
  const paginacion = obtenerPaginacion(query);
  return respuestaPaginada(Solicitud, construirFiltroOrdenes(query, usuario), paginacion, {
    populate: [
      { path: "cliente", select: "nombre correo tipoUsuario empresa" },
      { path: "muestras", select: "codigo nombreProducto categoria" }
    ]
  });
}

export async function obtenerOrdenPorId(id) {
  return Solicitud.findById(id)
    .populate("cliente", "nombre correo tipoUsuario empresa")
    .populate("muestras")
    .populate("mensajes.usuario", "nombre rol")
    .populate("historial.usuario", "nombre rol")
    .populate("resultado");
}

export async function crearOrden(datos) {
  return Solicitud.create(datos);
}

export async function guardarOrden(orden) {
  return orden.save();
}

export async function buscarMuestras(ids, propietario = null) {
  const filtro = { _id: { $in: ids } };
  if (propietario) filtro.propietario = propietario;
  return Muestra.find(filtro);
}

export async function buscarParametros(ids) {
  return Parametro.find({ _id: { $in: ids } });
}

export async function buscarResultadoDisponible(solicitudId) {
  return Resultado.findOne({ solicitud: solicitudId });
}

export async function buscarPagoActivo(solicitudId) {
  return Pago.findOne({ solicitud: solicitudId, estado: { $in: ["pendiente", "aprobado"] } });
}

export async function crearPago(datos) {
  return Pago.create(datos);
}

export default {
  construirFiltroOrdenes,
  listarOrdenes,
  obtenerOrdenPorId,
  crearOrden,
  guardarOrden,
  buscarMuestras,
  buscarParametros,
  buscarResultadoDisponible,
  buscarPagoActivo,
  crearPago
};
