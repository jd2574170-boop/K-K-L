import Bitacora from "../models/bitacora.model.js";

export async function registrarEvento({ usuario, accion, entidad, entidadId, detalle = "" }) {
  try {
    await Bitacora.create({
      usuario: usuario || null,
      accion,
      entidad,
      entidadId: entidadId ? String(entidadId) : "",
      detalle
    });
  } catch (error) {
    console.error("No se pudo guardar el evento de bitácora:", error.message);
  }
}
