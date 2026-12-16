import { Router } from "express";
import {
  registro, login, perfil, actualizarPerfil, cambiarPassword, recuperarPassword, restablecerPassword
} from "../controllers/auth.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";
import {
  reglaRegistro, reglaLogin, reglaPerfil, reglaCambiarPassword, reglaRecuperar, reglaRestablecer
} from "../middlewares/validacion.middleware.js";

const router = Router();
router.post("/registro", reglaRegistro, registro);
router.post("/login", reglaLogin, login);
router.post("/recuperar", reglaRecuperar, recuperarPassword);
router.post("/restablecer/:token", reglaRestablecer, restablecerPassword);
router.get("/perfil", autenticar, perfil);
router.patch("/perfil", autenticar, reglaPerfil, actualizarPerfil);
router.patch("/password", autenticar, reglaCambiarPassword, cambiarPassword);
export default router;
