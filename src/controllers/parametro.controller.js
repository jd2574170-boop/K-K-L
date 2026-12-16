import Parametro from "../models/parametro.model.js";
import { registrarEvento } from "../utils/bitacora.js";
import { obtenerPaginacion, respuestaPaginada } from "../utils/paginacion.js";

export async function listarParametros(req, res, next) {
  try {
    const filtro = {};
    if (req.usuario.rol !== "admin") filtro.disponible = true;
    else if (req.query.disponible !== undefined) filtro.disponible = req.query.disponible === "true" || req.query.disponible === "1";
    if (req.query.categoria) filtro.categoria = req.query.categoria;
    if (req.query.buscar) {
      const texto = String(req.query.buscar).trim();
      filtro.$or = [
        { nombre: { $regex: texto, $options: "i" } },
        { codigo: { $regex: texto, $options: "i" } }
      ];
    }
    const paginacion = obtenerPaginacion(req.query, 100, 200);
    const resultado = await respuestaPaginada(Parametro, filtro, paginacion, {
      populate: [{ path: "categoria", select: "nombre" }],
      sort: { nombre: 1 }
    });
    res.json(resultado);
  } catch (error) { next(error); }
}

export async function obtenerParametro(req, res, next) {
  try {
    const parametro = await Parametro.findById(req.params.id).populate("categoria", "nombre");
    if (!parametro) return res.status(404).json({ mensaje: "Parámetro no encontrado." });
    res.json(parametro);
  } catch (error) { next(error); }
}

export async function crearParametro(req, res, next) {
  try {
    const { codigo, nombre, descripcion, unidad, precioBase, categoria, disponible } = req.body;
    if (!codigo || !nombre) return res.status(400).json({ mensaje: "Código y nombre son obligatorios." });
    const parametro = await Parametro.create({
      codigo, nombre, descripcion, unidad,
      precioBase: Number(precioBase) || 0,
      categoria: categoria || null,
      disponible: disponible === undefined ? true : (disponible === true || disponible === "true")
    });
    await registrarEvento({ usuario: req.usuario._id, accion: "CREAR_PARAMETRO", entidad: "Parametro", entidadId: parametro._id });
    res.status(201).json({ mensaje: "Parámetro creado.", parametro });
  } catch (error) { next(error); }
}

export async function actualizarParametro(req, res, next) {
  try {
    const permitidos = ["codigo", "nombre", "descripcion", "unidad", "precioBase", "categoria", "disponible"];
    const cambios = {};
    for (const campo of permitidos) {
      if (req.body[campo] !== undefined) cambios[campo] = req.body[campo];
    }
    if (cambios.precioBase !== undefined) cambios.precioBase = Number(cambios.precioBase) || 0;
    const parametro = await Parametro.findByIdAndUpdate(req.params.id, cambios, { new: true, runValidators: true }).populate("categoria", "nombre");
    if (!parametro) return res.status(404).json({ mensaje: "Parámetro no encontrado." });
    await registrarEvento({ usuario: req.usuario._id, accion: "ACTUALIZAR_PARAMETRO", entidad: "Parametro", entidadId: parametro._id });
    res.json({ mensaje: "Parámetro actualizado.", parametro });
  } catch (error) { next(error); }
}

export async function eliminarParametro(req, res, next) {
  try {
    const parametro = await Parametro.findByIdAndDelete(req.params.id);
    if (!parametro) return res.status(404).json({ mensaje: "Parámetro no encontrado." });
    await registrarEvento({ usuario: req.usuario._id, accion: "ELIMINAR_PARAMETRO", entidad: "Parametro", entidadId: parametro._id });
    res.json({ mensaje: "Parámetro eliminado." });
  } catch (error) { next(error); }
}
