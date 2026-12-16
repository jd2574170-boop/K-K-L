import { Router } from "express";
import {
  listarUsuarios, obtenerUsuario, crearUsuario, actualizarUsuario,
  registro, login, perfil, actualizarPerfil, cambiarPassword,
  recuperarPassword, restablecerPassword
} from "../controllers/user.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";
import { permitirRoles } from "../middlewares/role.middleware.js";
import { validarEsquema } from "../middlewares/validateSchema.middleware.js";
import {
  esquemaRegistro, esquemaLogin, esquemaPerfil,
  esquemaCambiarPassword, esquemaRecuperar, esquemaRestablecer
} from "../schemas/auth.schema.js";
import { esquemaCrearUsuario, esquemaActualizarUsuario } from "../schemas/user.schema.js";

const router = Router();

// Rutas públicas de autenticación.
router.post("/registro", validarEsquema(esquemaRegistro), registro);
router.post("/login", validarEsquema(esquemaLogin), login);
router.post("/recuperar", validarEsquema(esquemaRecuperar), recuperarPassword);
router.post("/restablecer/:token", validarEsquema(esquemaRestablecer), restablecerPassword);
router.get("/perfil", autenticar, perfil);
router.patch("/perfil", autenticar, validarEsquema(esquemaPerfil), actualizarPerfil);
router.patch("/password", autenticar, validarEsquema(esquemaCambiarPassword), cambiarPassword);

// Gestión de usuarios: solo administradores.
router.use(autenticar, permitirRoles("admin"));
router.get("/", listarUsuarios);
router.get("/:id", validarEsquema(esquemaActualizarUsuario.slice(0, 1)), obtenerUsuario);
router.post("/", validarEsquema(esquemaCrearUsuario), crearUsuario);
router.patch("/:id", validarEsquema(esquemaActualizarUsuario), actualizarUsuario);

export default router;
