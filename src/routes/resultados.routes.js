import { Router } from "express";
import { crearResultado, listarResultados, obtenerResultado, habilitarResultado } from "../controllers/resultado.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";
import { permitirRoles } from "../middlewares/role.middleware.js";
import { subirArchivo } from "../middlewares/upload.middleware.js";

const router = Router();
router.use(autenticar);
router.get("/", listarResultados);
router.get("/:id", obtenerResultado);
router.post("/", permitirRoles("admin"), subirArchivo.single("archivo"), crearResultado);
router.patch("/:id/disponibilidad", permitirRoles("admin"), habilitarResultado);
export default router;
