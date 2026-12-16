import mongoose from "mongoose";

const inconformidadSchema = new mongoose.Schema({
  solicitud: { type: mongoose.Schema.Types.ObjectId, ref: "Solicitud", required: true },
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true },
  asunto: { type: String, required: true, trim: true, maxlength: 150 },
  descripcion: { type: String, required: true, trim: true, maxlength: 3000 },
  estado: { type: String, enum: ["abierta", "en_revision", "resuelta", "cerrada"], default: "abierta" },
  respuesta: { type: String, default: "" }
}, { timestamps: true });

export default mongoose.model("Inconformidad", inconformidadSchema);
