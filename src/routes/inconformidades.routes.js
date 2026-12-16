import { Router } from "express";
import { crearInconformidad, listarInconformidades, responderInconformidad } from "../controllers/inconformidad.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";
import { permitirRoles } from "../middlewares/role.middleware.js";

const router = Router();
router.use(autenticar);
router.get("/", listarInconformidades);
router.post("/", crearInconformidad);
router.patch("/:id", permitirRoles("admin"), responderInconformidad);
export default router;
