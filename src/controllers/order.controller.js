import * as servicio from "../services/order.service.js";

export async function listarOrdenes(req, res, next) {
  try {
    res.json(await servicio.listar(req.query, req.usuario));
  } catch (error) { next(error); }
}

export async function obtenerOrden(req, res, next) {
  try {
    res.json(await servicio.obtener(req.params.id, req.usuario));
  } catch (error) { next(error); }
}

export async function crearOrden(req, res, next) {
  try {
    const orden = await servicio.crear(req.body, req.usuario);
    res.status(201).json({ mensaje: "Solicitud creada correctamente.", solicitud: orden });
  } catch (error) { next(error); }
}

export async function cambiarEstado(req, res, next) {
  try {
    const resultado = await servicio.cambiarEstado(req.params.id, req.body, req.usuario);
    res.json({
      mensaje: "Estado actualizado.",
      solicitud: resultado.orden,
      transicionesDisponibles: resultado.transicionesDisponibles
    });
  } catch (error) { next(error); }
}

export async function enviarMensaje(req, res, next) {
  try {
    const mensajes = await servicio.enviarMensaje(req.params.id, req.body.texto, req.usuario);
    res.status(201).json({ mensaje: "Mensaje enviado.", mensajes });
  } catch (error) { next(error); }
}

export async function adjuntarDocumento(req, res, next) {
  try {
    const documentos = await servicio.adjuntarDocumento(req.params.id, req.file, req.usuario);
    res.status(201).json({ mensaje: "Documento adjuntado.", documentos });
  } catch (error) { next(error); }
}

export async function registrarPago(req, res, next) {
  try {
    const pago = await servicio.registrarPago(req.params.id, req.body, req.file, req.usuario);
    res.status(201).json({ mensaje: "Pago registrado y pendiente de revisión.", pago });
  } catch (error) { next(error); }
}
