import CategoriaParametro from "../models/categoriaParametro.model.js";
import Parametro from "../models/parametro.model.js";
import { registrarEvento } from "../utils/bitacora.js";

export async function listarCategorias(req, res, next) {
  try {
    const categorias = await CategoriaParametro.find().sort({ nombre: 1 });
    res.json(categorias);
  } catch (error) { next(error); }
}

export async function crearCategoria(req, res, next) {
  try {
    const { nombre, descripcion = "" } = req.body;
    if (!nombre) return res.status(400).json({ mensaje: "El nombre de la categoría es obligatorio." });
    const categoria = await CategoriaParametro.create({ nombre, descripcion });
    await registrarEvento({ usuario: req.usuario._id, accion: "CREAR_CATEGORIA", entidad: "CategoriaParametro", entidadId: categoria._id });
    res.status(201).json({ mensaje: "Categoría creada.", categoria });
  } catch (error) { next(error); }
}

export async function actualizarCategoria(req, res, next) {
  try {
    const cambios = {};
    if (req.body.nombre !== undefined) cambios.nombre = req.body.nombre;
    if (req.body.descripcion !== undefined) cambios.descripcion = req.body.descripcion;
    const categoria = await CategoriaParametro.findByIdAndUpdate(req.params.id, cambios, { new: true, runValidators: true });
    if (!categoria) return res.status(404).json({ mensaje: "Categoría no encontrada." });
    res.json({ mensaje: "Categoría actualizada.", categoria });
  } catch (error) { next(error); }
}

export async function eliminarCategoria(req, res, next) {
  try {
    const enUso = await Parametro.countDocuments({ categoria: req.params.id });
    if (enUso > 0) return res.status(409).json({ mensaje: "No puedes eliminar una categoría con parámetros asociados." });
    const categoria = await CategoriaParametro.findByIdAndDelete(req.params.id);
    if (!categoria) return res.status(404).json({ mensaje: "Categoría no encontrada." });
    res.json({ mensaje: "Categoría eliminada." });
  } catch (error) { next(error); }
}
