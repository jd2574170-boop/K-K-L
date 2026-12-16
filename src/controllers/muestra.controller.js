import Muestra from "../models/muestra.model.js";
import Solicitud from "../models/solicitud.model.js";
import { registrarEvento } from "../utils/bitacora.js";
import { obtenerPaginacion, respuestaPaginada } from "../utils/paginacion.js";

export async function crearMuestra(req, res, next) {
  try {
    const { nombreProducto, descripcion, categoria, lote } = req.body;
    if (!nombreProducto) return res.status(400).json({ mensaje: "El nombre del producto es obligatorio." });
    const muestra = await Muestra.create({
      codigo: `M-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      nombreProducto, descripcion, categoria, lote, propietario: req.usuario._id
    });
    await registrarEvento({ usuario: req.usuario._id, accion: "CREAR_MUESTRA", entidad: "Muestra", entidadId: muestra._id });
    res.status(201).json({ mensaje: "Muestra registrada.", muestra });
  } catch (error) { next(error); }
}

export async function listarMuestras(req, res, next) {
  try {
    const filtro = req.usuario.rol === "admin" ? {} : { propietario: req.usuario._id };
    if (req.query.buscar) {
      const texto = String(req.query.buscar).trim();
      filtro.$or = [
        { nombreProducto: { $regex: texto, $options: "i" } },
        { codigo: { $regex: texto, $options: "i" } },
        { lote: { $regex: texto, $options: "i" } }
      ];
    }
    const paginacion = obtenerPaginacion(req.query);
    const resultado = await respuestaPaginada(Muestra, filtro, paginacion, {
      populate: [{ path: "propietario", select: "nombre correo" }]
    });
    res.json(resultado);
  } catch (error) { next(error); }
}

export async function obtenerMuestra(req, res, next) {
  try {
    const muestra = await Muestra.findById(req.params.id).populate("propietario", "nombre correo");
    if (!muestra) return res.status(404).json({ mensaje: "Muestra no encontrada." });
    const propietario = muestra.propietario?._id || muestra.propietario;
    if (req.usuario.rol !== "admin" && String(propietario) !== String(req.usuario._id)) {
      return res.status(403).json({ mensaje: "No puedes consultar esta muestra." });
    }
    res.json(muestra);
  } catch (error) { next(error); }
}

export async function actualizarMuestra(req, res, next) {
  try {
    const muestra = await Muestra.findById(req.params.id);
    if (!muestra) return res.status(404).json({ mensaje: "Muestra no encontrada." });
    if (req.usuario.rol !== "admin" && String(muestra.propietario) !== String(req.usuario._id)) {
      return res.status(403).json({ mensaje: "No puedes modificar esta muestra." });
    }
    const permitidos = ["nombreProducto", "descripcion", "categoria", "lote"];
    for (const campo of permitidos) {
      if (req.body[campo] !== undefined) muestra[campo] = req.body[campo];
    }
    await muestra.save();
    await registrarEvento({ usuario: req.usuario._id, accion: "ACTUALIZAR_MUESTRA", entidad: "Muestra", entidadId: muestra._id });
    res.json({ mensaje: "Muestra actualizada.", muestra });
  } catch (error) { next(error); }
}

export async function eliminarMuestra(req, res, next) {
  try {
    const muestra = await Muestra.findById(req.params.id);
    if (!muestra) return res.status(404).json({ mensaje: "Muestra no encontrada." });
    if (req.usuario.rol !== "admin" && String(muestra.propietario) !== String(req.usuario._id)) {
      return res.status(403).json({ mensaje: "No puedes eliminar esta muestra." });
    }
    const solicitudesAsociadas = await Solicitud.countDocuments({ muestras: muestra._id });
    if (solicitudesAsociadas > 0) {
      return res.status(409).json({
        mensaje: "No puedes eliminar una muestra asociada a una solicitud. Elimina o actualiza la solicitud primero."
      });
    }
    await muestra.deleteOne();
    await registrarEvento({ usuario: req.usuario._id, accion: "ELIMINAR_MUESTRA", entidad: "Muestra", entidadId: muestra._id });
    res.json({ mensaje: "Muestra eliminada." });
  } catch (error) { next(error); }
}
