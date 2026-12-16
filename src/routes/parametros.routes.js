import { Router } from "express";
import { listarParametros, obtenerParametro, crearParametro, actualizarParametro, eliminarParametro } from "../controllers/parametro.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";
import { permitirRoles } from "../middlewares/role.middleware.js";

const router = Router();
router.use(autenticar);
router.get("/", listarParametros);
router.get("/:id", obtenerParametro);
router.post("/", permitirRoles("admin"), crearParametro);
router.patch("/:id", permitirRoles("admin"), actualizarParametro);
router.delete("/:id", permitirRoles("admin"), eliminarParametro);
export default router;
