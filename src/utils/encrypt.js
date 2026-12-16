import bcrypt from "bcryptjs";

const RONDAS = 10;

/** Genera un hash seguro para una contraseña con las mismas rondas del modelo Usuario. */
export async function hashPassword(password) {
  return bcrypt.hash(String(password), RONDAS);
}

/** Compara una contraseña en texto plano contra el hash guardado. */
export async function compararPassword(password, hash) {
  if (password === undefined || password === null || !hash) return false;
  return bcrypt.compare(String(password), String(hash));
}

export default { hashPassword, compararPassword };
