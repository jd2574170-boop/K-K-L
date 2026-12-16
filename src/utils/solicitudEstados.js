// Reglas de negocio para el flujo de estados de una solicitud.
export const ESTADOS_SOLICITUD = [
  "recibida",
  "en_revision",
  "pendiente_pago",
  "pago_en_revision",
  "en_proceso",
  "requiere_informacion",
  "finalizada",
  "rechazada"
];

// Transiciones permitidas entre estados.
export const TRANSICIONES = {
  recibida: ["en_revision", "pendiente_pago", "requiere_informacion", "rechazada"],
  en_revision: ["en_proceso", "pendiente_pago", "requiere_informacion", "finalizada", "rechazada"],
  pendiente_pago: ["pago_en_revision", "en_revision", "rechazada"],
  pago_en_revision: ["en_revision", "pendiente_pago", "rechazada"],
  en_proceso: ["requiere_informacion", "en_revision", "finalizada", "rechazada"],
  requiere_informacion: ["en_revision", "en_proceso", "rechazada"],
  finalizada: [],
  rechazada: ["en_revision"]
};

export function puedeTransicionar(estadoActual, estadoNuevo) {
  return Boolean(TRANSICIONES[estadoActual]?.includes(estadoNuevo));
}

/**
 * Aplica el paso a "finalizada" cuando un resultado queda disponible.
 * Devuelve un mensaje de error si el estado actual no lo permite, o null si todo bien.
 */
export function finalizarConResultado(solicitud, usuarioId) {
  if (solicitud.estado === "finalizada") return null;
  if (!puedeTransicionar(solicitud.estado, "finalizada")) {
    return `No puedes habilitar el resultado: la solicitud está en estado ${solicitud.estado} y no puede pasar a finalizada.`;
  }
  const anterior = solicitud.estado;
  solicitud.estado = "finalizada";
  solicitud.historial.push({
    estadoAnterior: anterior,
    estadoNuevo: "finalizada",
    observacion: "Resultado habilitado",
    usuario: usuarioId
  });
  return null;
}
