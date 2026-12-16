import * as servicio from "../services/product.service.js";

function rolDelUsuario(req) {
  return req.usuario ? req.usuario.rol : "cliente";
}

export async function listarProductos(req, res, next) {
  try {
    res.json(await servicio.listar(req.query, rolDelUsuario(req)));
  } catch (error) { next(error); }
}

export async function listarCategorias(req, res, next) {
  try {
    res.json(await servicio.listarCategorias());
  } catch (error) { next(error); }
}

export async function obtenerProducto(req, res, next) {
  try {
    res.json(await servicio.obtener(req.params.id));
  } catch (error) { next(error); }
}

export async function crearProducto(req, res, next) {
  try {
    const producto = await servicio.crear(req.body, req.usuario);
    res.status(201).json({ mensaje: "Parámetro creado.", parametro: producto });
  } catch (error) { next(error); }
}

export async function actualizarProducto(req, res, next) {
  try {
    const producto = await servicio.actualizar(req.params.id, req.body, req.usuario);
    res.json({ mensaje: "Parámetro actualizado.", parametro: producto });
  } catch (error) { next(error); }
}

export async function eliminarProducto(req, res, next) {
  try {
    const resultado = await servicio.eliminar(req.params.id, req.usuario);
    res.json(resultado);
  } catch (error) { next(error); }
}
