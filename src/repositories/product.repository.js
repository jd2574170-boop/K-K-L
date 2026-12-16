import Parametro, { CategoriaParametro } from "../models/product.model.js";
import { obtenerPaginacion, respuestaPaginada } from "../utils/paginacion.js";

export function construirFiltroProductos(query = {}, rol = "cliente") {
  const filtro = {};
  if (rol !== "admin") filtro.disponible = true;
  else if (query.disponible !== undefined) filtro.disponible = query.disponible === "true" || query.disponible === "1";
  if (query.categoria) filtro.categoria = query.categoria;
  if (query.buscar) {
    const texto = String(query.buscar).trim();
    filtro.$or = [
      { nombre: { $regex: texto, $options: "i" } },
      { codigo: { $regex: texto, $options: "i" } }
    ];
  }
  return filtro;
}

export async function listarProductos(query = {}, rol = "cliente") {
  const paginacion = obtenerPaginacion(query, 100, 200);
  return respuestaPaginada(Parametro, construirFiltroProductos(query, rol), paginacion, {
    populate: [{ path: "categoria", select: "nombre" }],
    sort: { nombre: 1 }
  });
}

export async function obtenerProductoPorId(id) {
  return Parametro.findById(id).populate("categoria", "nombre");
}

export async function crearProducto(datos) {
  return Parametro.create(datos);
}

export async function actualizarProducto(id, cambios) {
  return Parametro.findByIdAndUpdate(id, cambios, { new: true, runValidators: true }).populate("categoria", "nombre");
}

export async function eliminarProducto(id) {
  return Parametro.findByIdAndDelete(id);
}

export async function listarCategorias() {
  return CategoriaParametro.find().sort({ nombre: 1 });
}

export default {
  construirFiltroProductos,
  listarProductos,
  obtenerProductoPorId,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  listarCategorias
};
