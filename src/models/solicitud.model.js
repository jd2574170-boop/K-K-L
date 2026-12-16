import mongoose from "mongoose";

const mensajeSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true },
  texto: { type: String, required: true, trim: true, maxlength: 2000 },
  fecha: { type: Date, default: Date.now }
}, { _id: true });

const documentoSchema = new mongoose.Schema({
  nombreOriginal: String,
  nombreArchivo: String,
  ruta: String,
  mimetype: String,
  tamano: Number,
  subidoPor: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario" },
  fecha: { type: Date, default: Date.now }
}, { _id: true });

const historialSchema = new mongoose.Schema({
  estadoAnterior: String,
  estadoNuevo: String,
  observacion: { type: String, default: "" },
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario" },
  fecha: { type: Date, default: Date.now }
}, { _id: true });

const analisisSchema = new mongoose.Schema({
  parametro: { type: mongoose.Schema.Types.ObjectId, ref: "Parametro", default: null },
  codigo: { type: String, trim: true, default: "" },
  nombre: { type: String, required: true, trim: true },
  unidad: { type: String, trim: true, default: "" },
  precio: { type: Number, default: 0, min: 0 }
}, { _id: false });

const solicitudSchema = new mongoose.Schema({
  numero: { type: String, unique: true, required: true },
  cliente: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true },
  muestras: [{ type: mongoose.Schema.Types.ObjectId, ref: "Muestra", required: true }],
  analisis: { type: [analisisSchema], default: [] },
  observaciones: { type: String, trim: true, default: "" },
  estado: {
    type: String,
    enum: ["recibida", "en_revision", "pendiente_pago", "pago_en_revision", "en_proceso", "requiere_informacion", "finalizada", "rechazada"],
    default: "recibida"
  },
  valorTotal: { type: Number, default: 0, min: 0 },
  mensajes: [mensajeSchema],
  documentos: [documentoSchema],
  historial: [historialSchema],
  resultado: { type: mongoose.Schema.Types.ObjectId, ref: "Resultado", default: null }
}, { timestamps: true });

export default mongoose.model("Solicitud", solicitudSchema);
