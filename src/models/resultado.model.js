import mongoose from "mongoose";

const resultadoSchema = new mongoose.Schema({
  solicitud: { type: mongoose.Schema.Types.ObjectId, ref: "Solicitud", required: true, unique: true },
  descripcion: { type: String, trim: true, default: "" },
  valores: [{ parametro: String, valor: String, unidad: String }],
  archivo: {
    nombreOriginal: String,
    nombreArchivo: String,
    ruta: String,
    mimetype: String
  },
  disponible: { type: Boolean, default: false },
  creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true },
  fechaHabilitacion: { type: Date, default: null }
}, { timestamps: true });

export default mongoose.model("Resultado", resultadoSchema);
