import { validar } from "./validacion.middleware.js";

export { validar };

/**
 * Ejecuta las reglas de un esquema de express-validator y luego validar.
 * Acepta un arreglo de reglas o una sola regla.
 */
export function validarEsquema(esquema = []) {
  const reglas = Array.isArray(esquema) ? esquema : [esquema];
  return [...reglas.filter((regla) => regla !== validar), validar];
}

export default { validar, validarEsquema };
