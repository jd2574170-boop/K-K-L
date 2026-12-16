import mongoose from "mongoose";

const bitacoraSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", default: null },
  accion: { type: String, required: true },
  entidad: { type: String, required: true },
  entidadId: { type: String, default: "" },
  detalle: { type: String, default: "" }
}, { timestamps: true });

export default mongoose.model("Bitacora", bitacoraSchema);
