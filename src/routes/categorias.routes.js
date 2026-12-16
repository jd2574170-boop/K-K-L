import { Router } from "express";
import { listarCategorias, crearCategoria, actualizarCategoria, eliminarCategoria } from "../controllers/categoria.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";
import { permitirRoles } from "../middlewares/role.middleware.js";

const router = Router();
router.use(autenticar);
router.get("/", listarCategorias);
router.post("/", permitirRoles("admin"), crearCategoria);
router.patch("/:id", permitirRoles("admin"), actualizarCategoria);
router.delete("/:id", permitirRoles("admin"), eliminarCategoria);
export default router;
