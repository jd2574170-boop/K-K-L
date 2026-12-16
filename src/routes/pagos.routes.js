import { Router } from "express";
import { listarPagos, revisarPago } from "../controllers/pago.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";
import { permitirRoles } from "../middlewares/role.middleware.js";

const router = Router();
router.use(autenticar);
router.get("/", listarPagos);
router.patch("/:id/revision", permitirRoles("admin"), revisarPago);
export default router;
