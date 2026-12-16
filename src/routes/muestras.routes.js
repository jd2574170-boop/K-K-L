import { Router } from "express";
import { crearMuestra, listarMuestras, obtenerMuestra, actualizarMuestra, eliminarMuestra } from "../controllers/muestra.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";

const router = Router();
router.use(autenticar);
router.get("/", listarMuestras);
router.post("/", crearMuestra);
router.get("/:id", obtenerMuestra);
router.patch("/:id", actualizarMuestra);
router.delete("/:id", eliminarMuestra);
export default router;
