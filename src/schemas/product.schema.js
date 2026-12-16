import { body, param } from "express-validator";

export const esquemaIdProducto = [
  param("id").isMongoId().withMessage("Identificador de parámetro no válido.")
];

export const esquemaCrearProducto = [
  body("codigo").trim().notEmpty().withMessage("El código es obligatorio.").isLength({ max: 40 }).withMessage("El código no puede superar 40 caracteres."),
  body("nombre").trim().notEmpty().withMessage("El nombre es obligatorio.").isLength({ max: 150 }).withMessage("El nombre no puede superar 150 caracteres."),
  body("descripcion").optional().trim(),
  body("unidad").optional().trim(),
  body("precioBase").optional().isFloat({ min: 0 }).withMessage("El precio base debe ser un número mayor o igual a cero."),
  body("categoria").optional({ nullable: true }).isMongoId().withMessage("La categoría no es válida."),
  body("disponible").optional().isBoolean().withMessage("El campo disponible debe ser verdadero o falso.")
];

export const esquemaActualizarProducto = [
  ...esquemaIdProducto,
  body("codigo").optional().trim().notEmpty().withMessage("El código no puede quedar vacío."),
  body("nombre").optional().trim().notEmpty().withMessage("El nombre no puede quedar vacío."),
  body("descripcion").optional().trim(),
  body("unidad").optional().trim(),
  body("precioBase").optional().isFloat({ min: 0 }).withMessage("El precio base debe ser un número mayor o igual a cero."),
  body("categoria").optional({ nullable: true }).isMongoId().withMessage("La categoría no es válida."),
  body("disponible").optional().isBoolean().withMessage("El campo disponible debe ser verdadero o falso.")
];

export default {
  id: esquemaIdProducto,
  crear: esquemaCrearProducto,
  actualizar: esquemaActualizarProducto
};
