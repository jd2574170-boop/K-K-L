import Pago from "../models/pago.model.js";
import Solicitud from "../models/solicitud.model.js";
import { registrarEvento } from "../utils/bitacora.js";
import { obtenerPaginacion, respuestaPaginada } from "../utils/paginacion.js";

export async function listarPagos(req, res, next) {
  try {
    const filtro = req.usuario.rol === "admin" ? {} : { usuario: req.usuario._id };
    if (req.query.estado) filtro.estado = req.query.estado;
    if (req.query.solicitud) filtro.solicitud = req.query.solicitud;
    const paginacion = obtenerPaginacion(req.query);
    const resultado = await respuestaPaginada(Pago, filtro, paginacion, {
      populate: [
        { path: "usuario", select: "nombre correo" },
        { path: "solicitud", select: "numero estado valorTotal" }
      ]
    });
    res.json(resultado);
  } catch (error) { next(error); }
}

export async function revisarPago(req, res, next) {
  try {
    const { estado, observacion = "" } = req.body;
    if (!["aprobado", "rechazado"].includes(estado)) return res.status(400).json({ mensaje: "El estado debe ser aprobado o rechazado." });
    const pago = await Pago.findById(req.params.id);
    if (!pago) return res.status(404).json({ mensaje: "Pago no encontrado." });
    if (pago.estado !== "pendiente") return res.status(409).json({ mensaje: "Este pago ya fue revisado." });
    pago.estado = estado;
    pago.observacion = observacion;
    pago.revisadoPor = req.usuario._id;
    pago.fechaRevision = new Date();
    await pago.save();

    const solicitud = await Solicitud.findById(pago.solicitud);
    if (solicitud) {
      const anterior = solicitud.estado;
      solicitud.estado = estado === "aprobado" ? "en_revision" : "pendiente_pago";
      solicitud.historial.push({
        estadoAnterior: anterior, estadoNuevo: solicitud.estado,
        observacion: estado === "aprobado" ? "Pago aprobado" : `Pago rechazado. ${observacion}`,
        usuario: req.usuario._id
      });
      await solicitud.save();
    }
    await registrarEvento({ usuario: req.usuario._id, accion: "REVISAR_PAGO", entidad: "Pago", entidadId: pago._id, detalle: estado });
    res.json({ mensaje: "Pago revisado.", pago });
  } catch (error) { next(error); }
}
