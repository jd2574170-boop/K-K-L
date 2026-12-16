import mongoose from "mongoose";

const pagoSchema = new mongoose.Schema({
  solicitud: { type: mongoose.Schema.Types.ObjectId, ref: "Solicitud", required: true },
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true },
  valor: { type: Number, required: true, min: 0 },
  metodo: { type: String, enum: ["transferencia", "tarjeta", "efectivo", "otro"], required: true },
  referencia: { type: String, trim: true, default: "" },
  comprobante: {
    nombreOriginal: String,
    nombreArchivo: String,
    ruta: String,
    mimetype: String
  },
  estado: { type: String, enum: ["pendiente", "aprobado", "rechazado"], default: "pendiente" },
  observacion: { type: String, default: "" },
  revisadoPor: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", default: null },
  fechaRevision: { type: Date, default: null }
}, { timestamps: true });

export default mongoose.model("Pago", pagoSchema);
