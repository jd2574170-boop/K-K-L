import { body } from "express-validator";

export const esquemaRegistro = [
  body("nombre").trim().notEmpty().withMessage("El nombre es obligatorio."),
  body("correo").trim().isEmail().withMessage("Correo no válido.").normalizeEmail(),
  body("tipoUsuario").isIn(["interno", "externo"]).withMessage("Tipo de usuario no válido."),
  body("password").isLength({ min: 6 }).withMessage("La contraseña debe tener al menos 6 caracteres.")
];

export const esquemaLogin = [
  body("correo").trim().isEmail().withMessage("Correo no válido.").normalizeEmail(),
  body("password").notEmpty().withMessage("La contraseña es obligatoria.")
];

export const esquemaPerfil = [
  body("nombre").optional().trim().notEmpty().withMessage("El nombre no puede quedar vacío."),
  body("telefono").optional().trim(),
  body("empresa").optional().trim()
];

export const esquemaCambiarPassword = [
  body("actual").notEmpty().withMessage("La contraseña actual es obligatoria."),
  body("nueva").isLength({ min: 6 }).withMessage("La nueva contraseña debe tener al menos 6 caracteres.")
];

export const esquemaRecuperar = [
  body("correo").trim().isEmail().withMessage("Correo no válido.").normalizeEmail()
];

export const esquemaRestablecer = [
  body("password").isLength({ min: 6 }).withMessage("La nueva contraseña debe tener al menos 6 caracteres.")
];

export default {
  registro: esquemaRegistro,
  login: esquemaLogin,
  perfil: esquemaPerfil,
  cambiarPassword: esquemaCambiarPassword,
  recuperar: esquemaRecuperar,
  restablecer: esquemaRestablecer
};
