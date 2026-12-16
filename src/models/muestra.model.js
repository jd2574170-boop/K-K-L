import mongoose from "mongoose";

const muestraSchema = new mongoose.Schema({
  codigo: { type: String, unique: true, required: true },
  nombreProducto: { type: String, required: true, trim: true },
  descripcion: { type: String, trim: true, default: "" },
  categoria: { type: String, trim: true, default: "" },
  lote: { type: String, trim: true, default: "" },
  fechaRegistro: { type: Date, default: Date.now },
  propietario: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true }
}, { timestamps: true });

export default mongoose.model("Muestra", muestraSchema);
