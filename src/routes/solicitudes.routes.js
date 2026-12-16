import { Router } from "express";
import {
  crearSolicitud, listarSolicitudes, obtenerSolicitud, cambiarEstado,
  enviarMensaje, adjuntarDocumento, registrarPago
} from "../controllers/solicitud.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";
import { permitirRoles } from "../middlewares/role.middleware.js";
import { subirArchivo } from "../middlewares/upload.middleware.js";

const router = Router();
router.use(autenticar);
router.get("/", listarSolicitudes);
router.post("/", crearSolicitud);
router.get("/:id", obtenerSolicitud);
router.patch("/:id/estado", permitirRoles("admin"), cambiarEstado);
router.post("/:id/mensajes", enviarMensaje);
router.post("/:id/documentos", subirArchivo.single("archivo"), adjuntarDocumento);
router.post("/:id/pago", subirArchivo.single("comprobante"), registrarPago);
export default router;
