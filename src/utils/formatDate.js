const LOCALIDAD = "es-CO";
const ZONA_HORARIA = "America/Bogota";

function convertir(fecha) {
  const valor = fecha instanceof Date ? fecha : new Date(fecha);
  return Number.isNaN(valor.getTime()) ? null : valor;
}

/** Devuelve la fecha en español para Colombia, o una cadena vacía si no es válida. */
export function formatearFecha(fecha, opciones = {}) {
  const valor = convertir(fecha);
  if (!valor) return "";
  return new Intl.DateTimeFormat(LOCALIDAD, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: ZONA_HORARIA,
    ...opciones
  }).format(valor);
}

/** Fecha y hora en Colombia, en formato de 24 horas. */
export function formatearFechaHora(fecha) {
  return formatearFecha(fecha, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
}

/** Solo la hora en Colombia. */
export function formatearHora(fecha) {
  return formatearFecha(fecha, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
}

export default { formatearFecha, formatearFechaHora, formatearHora };
