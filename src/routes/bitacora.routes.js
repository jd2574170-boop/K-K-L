import { Router } from "express";
import { listarBitacora } from "../controllers/bitacora.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";
import { permitirRoles } from "../middlewares/role.middleware.js";

const router = Router();
router.get("/", autenticar, permitirRoles("admin"), listarBitacora);
export default router;
