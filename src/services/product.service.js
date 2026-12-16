import {
  listarProductos,
  obtenerProductoPorId,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  listarCategorias as listarCategoriasRepositorio
} from "../repositories/product.repository.js";
import { registrarEvento } from "../utils/bitacora.js";

function fallo(mensaje, status = 400) {
  const error = new Error(mensaje);
  error.status = status;
  return error;
}

export async function listar(query = {}, rol = "cliente") {
  return listarProductos(query, rol);
}

export async function obtener(id) {
  const producto = await obtenerProductoPorId(id);
  if (!producto) throw fallo("Parámetro no encontrado.", 404);
  return producto;
}

export async function listarCategorias() {
  return listarCategoriasRepositorio();
}

function normalizarDisponible(valor) {
  return valor === undefined ? true : valor === true || valor === "true" || valor === 1 || valor === "1";
}

export async function crear(datos, usuario) {
  if (!datos.codigo || !datos.nombre) throw fallo("Código y nombre son obligatorios.");
  const producto = await crearProducto({
    codigo: datos.codigo,
    nombre: datos.nombre,
    descripcion: datos.descripcion || "",
    unidad: datos.unidad || "",
    precioBase: Number(datos.precioBase) || 0,
    categoria: datos.categoria || null,
    disponible: normalizarDisponible(datos.disponible)
  });
  await registrarEvento({
    usuario: usuario ? usuario._id : null,
    accion: "CREAR_PARAMETRO",
    entidad: "Parametro",
    entidadId: producto._id
  });
  return producto;
}

export async function actualizar(id, datos, usuario) {
  const permitidos = ["codigo", "nombre", "descripcion", "unidad", "precioBase", "categoria", "disponible"];
  const cambios = {};
  for (const campo of permitidos) {
    if (datos[campo] !== undefined) cambios[campo] = datos[campo];
  }
  if (cambios.precioBase !== undefined) cambios.precioBase = Number(cambios.precioBase) || 0;
  if (cambios.disponible !== undefined) cambios.disponible = normalizarDisponible(cambios.disponible);

  const producto = await actualizarProducto(id, cambios);
  if (!producto) throw fallo("Parámetro no encontrado.", 404);
  await registrarEvento({
    usuario: usuario ? usuario._id : null,
    accion: "ACTUALIZAR_PARAMETRO",
    entidad: "Parametro",
    entidadId: producto._id
  });
  return producto;
}

export async function eliminar(id, usuario) {
  const producto = await eliminarProducto(id);
  if (!producto) throw fallo("Parámetro no encontrado.", 404);
  await registrarEvento({
    usuario: usuario ? usuario._id : null,
    accion: "ELIMINAR_PARAMETRO",
    entidad: "Parametro",
    entidadId: producto._id
  });
  return { mensaje: "Parámetro eliminado." };
}

export default { listar, obtener, listarCategorias, crear, actualizar, eliminar };
