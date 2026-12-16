import { body, param } from "express-validator";
import { ESTADOS_SOLICITUD } from "../utils/solicitudEstados.js";

export const esquemaIdOrden = [
  param("id").isMongoId().withMessage("Identificador de solicitud no válido.")
];

export const esquemaCrearOrden = [
  body("muestras").isArray({ min: 1 }).withMessage("Selecciona al menos una muestra."),
  body("muestras.*").isMongoId().withMessage("Una o más muestras tienen un identificador inválido."),
  body("analisis").isArray({ min: 1 }).withMessage("Selecciona al menos un análisis."),
  body("observaciones").optional().trim()
];

export const esquemaCambiarEstado = [
  ...esquemaIdOrden,
  body("estado").isIn(ESTADOS_SOLICITUD).withMessage("Estado no válido."),
  body("observacion").optional().trim()
];

export const esquemaMensaje = [
  ...esquemaIdOrden,
  body("texto").trim().notEmpty().withMessage("El mensaje no puede estar vacío.")
];

export const esquemaRegistrarPago = [
  ...esquemaIdOrden,
  body("metodo").isIn(["transferencia", "tarjeta", "efectivo", "otro"]).withMessage("Método de pago no válido."),
  body("referencia").optional().trim()
];

export default {
  id: esquemaIdOrden,
  crear: esquemaCrearOrden,
  cambiarEstado: esquemaCambiarEstado,
  mensaje: esquemaMensaje,
  pago: esquemaRegistrarPago
};
