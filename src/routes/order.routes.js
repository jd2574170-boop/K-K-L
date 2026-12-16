import { Router } from "express";
import {
  listarOrdenes, obtenerOrden, crearOrden, cambiarEstado,
  enviarMensaje, adjuntarDocumento, registrarPago
} from "../controllers/order.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";
import { permitirRoles } from "../middlewares/role.middleware.js";
import { validarEsquema } from "../middlewares/validateSchema.middleware.js";
import { subirArchivo } from "../middlewares/upload.middleware.js";
import {
  esquemaCrearOrden, esquemaCambiarEstado,
  esquemaMensaje, esquemaRegistrarPago
} from "../schemas/order.schema.js";

const router = Router();
router.use(autenticar);

router.get("/", listarOrdenes);
router.post("/", validarEsquema(esquemaCrearOrden), crearOrden);
router.get("/:id", validarEsquema(esquemaMensaje.slice(0, 1)), obtenerOrden);
router.patch("/:id/estado", permitirRoles("admin"), validarEsquema(esquemaCambiarEstado), cambiarEstado);
router.post("/:id/mensajes", validarEsquema(esquemaMensaje), enviarMensaje);
router.post("/:id/documentos", subirArchivo.single("archivo"), adjuntarDocumento);
router.post("/:id/pago", subirArchivo.single("comprobante"), validarEsquema(esquemaRegistrarPago), registrarPago);

export default router;
