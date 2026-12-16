import { Router } from "express";
import {
  listarProductos, listarCategorias, obtenerProducto,
  crearProducto, actualizarProducto, eliminarProducto
} from "../controllers/product.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";
import { permitirRoles } from "../middlewares/role.middleware.js";
import { validarEsquema } from "../middlewares/validateSchema.middleware.js";
import { esquemaCrearProducto, esquemaActualizarProducto } from "../schemas/product.schema.js";

const router = Router();
router.use(autenticar);

router.get("/", listarProductos);
router.get("/categorias", listarCategorias);
router.get("/:id", validarEsquema(esquemaActualizarProducto.slice(0, 1)), obtenerProducto);
router.post("/", permitirRoles("admin"), validarEsquema(esquemaCrearProducto), crearProducto);
router.patch("/:id", permitirRoles("admin"), validarEsquema(esquemaActualizarProducto), actualizarProducto);
router.delete("/:id", permitirRoles("admin"), validarEsquema(esquemaActualizarProducto.slice(0, 1)), eliminarProducto);

export default router;
