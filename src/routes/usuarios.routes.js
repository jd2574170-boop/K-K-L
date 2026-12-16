import { Router } from "express";
import { listarUsuarios, obtenerUsuario, actualizarUsuario } from "../controllers/usuario.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";
import { permitirRoles } from "../middlewares/role.middleware.js";

const router = Router();
router.use(autenticar, permitirRoles("admin"));
router.get("/", listarUsuarios);
router.get("/:id", obtenerUsuario);
router.patch("/:id", actualizarUsuario);
export default router;
