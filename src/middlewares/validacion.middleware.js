import { body, validationResult } from "express-validator";

export function validar(req, res, next) {
  const errores = validationResult(req);
  if (errores.isEmpty()) return next();
  return res.status(400).json({ mensaje: "Datos inválidos.", errores: errores.array().map((e) => e.msg) });
}

export const reglaRegistro = [
  body("nombre").trim().notEmpty().withMessage("El nombre es obligatorio."),
  body("correo").trim().isEmail().withMessage("Correo no válido.").normalizeEmail(),
  body("tipoUsuario").isIn(["interno", "externo"]).withMessage("Tipo de usuario no válido."),
  body("password").isLength({ min: 6 }).withMessage("La contraseña debe tener al menos 6 caracteres."),
  validar
];

export const reglaLogin = [
  body("correo").trim().isEmail().withMessage("Correo no válido.").normalizeEmail(),
  body("password").notEmpty().withMessage("La contraseña es obligatoria."),
  validar
];

export const reglaPerfil = [
  body("nombre").optional().trim().notEmpty().withMessage("El nombre no puede quedar vacío."),
  body("telefono").optional().trim(),
  body("empresa").optional().trim(),
  validar
];

export const reglaCambiarPassword = [
  body("actual").notEmpty().withMessage("La contraseña actual es obligatoria."),
  body("nueva").isLength({ min: 6 }).withMessage("La nueva contraseña debe tener al menos 6 caracteres."),
  validar
];

export const reglaRecuperar = [
  body("correo").trim().isEmail().withMessage("Correo no válido.").normalizeEmail(),
  validar
];

export const reglaRestablecer = [
  body("password").isLength({ min: 6 }).withMessage("La nueva contraseña debe tener al menos 6 caracteres."),
  validar
];
