import { body, param } from "express-validator";

export const esquemaIdUsuario = [
  param("id").isMongoId().withMessage("Identificador de usuario no válido.")
];

export const esquemaCrearUsuario = [
  body("nombre").trim().notEmpty().withMessage("El nombre es obligatorio."),
  body("correo").trim().isEmail().withMessage("Correo no válido.").normalizeEmail(),
  body("tipoUsuario").isIn(["interno", "externo"]).withMessage("Tipo de usuario no válido."),
  body("password").isLength({ min: 6 }).withMessage("La contraseña debe tener al menos 6 caracteres."),
  body("rol").optional().isIn(["cliente", "admin"]).withMessage("Rol no válido."),
  body("telefono").optional().trim(),
  body("empresa").optional().trim(),
  body("activo").optional().isBoolean().withMessage("El campo activo debe ser verdadero o falso.")
];

export const esquemaActualizarUsuario = [
  ...esquemaIdUsuario,
  body("nombre").optional().trim().notEmpty().withMessage("El nombre no puede quedar vacío."),
  body("telefono").optional().trim(),
  body("empresa").optional().trim(),
  body("activo").optional().isBoolean().withMessage("El campo activo debe ser verdadero o falso."),
  body("rol").optional().isIn(["cliente", "admin"]).withMessage("Rol no válido."),
  body("tipoUsuario").optional().isIn(["interno", "externo"]).withMessage("Tipo de usuario no válido.")
];

export default {
  id: esquemaIdUsuario,
  crear: esquemaCrearUsuario,
  actualizar: esquemaActualizarUsuario
};
