import Bitacora from "../models/bitacora.model.js";
import { obtenerPaginacion, respuestaPaginada } from "../utils/paginacion.js";

export async function listarBitacora(req, res, next) {
  try {
    const filtro = {};
    if (req.query.accion) filtro.accion = req.query.accion;
    if (req.query.entidad) filtro.entidad = req.query.entidad;
    if (req.query.buscar) {
      const texto = String(req.query.buscar).trim();
      filtro.$or = [
        { accion: { $regex: texto, $options: "i" } },
        { entidad: { $regex: texto, $options: "i" } },
        { detalle: { $regex: texto, $options: "i" } }
      ];
    }
    const paginacion = obtenerPaginacion(req.query, 50, 500);
    const resultado = await respuestaPaginada(Bitacora, filtro, paginacion, {
      populate: [{ path: "usuario", select: "nombre correo rol" }]
    });
    res.json(resultado);
  } catch (error) { next(error); }
}
