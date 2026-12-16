import mongoose from "mongoose";

const categoriaParametroSchema = new mongoose.Schema({
  nombre: { type: String, required: true, unique: true, trim: true, maxlength: 120 },
  descripcion: { type: String, trim: true, default: "" }
}, { timestamps: true });

export default mongoose.model("CategoriaParametro", categoriaParametroSchema);
