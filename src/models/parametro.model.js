import mongoose from "mongoose";

const parametroSchema = new mongoose.Schema({
  codigo: { type: String, required: true, unique: true, trim: true, uppercase: true, maxlength: 40 },
  nombre: { type: String, required: true, trim: true, maxlength: 150 },
  descripcion: { type: String, trim: true, default: "" },
  unidad: { type: String, trim: true, default: "" },
  precioBase: { type: Number, default: 0, min: 0 },
  categoria: { type: mongoose.Schema.Types.ObjectId, ref: "CategoriaParametro", default: null },
  disponible: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model("Parametro", parametroSchema);
