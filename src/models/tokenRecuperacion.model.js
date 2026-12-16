import mongoose from "mongoose";

const tokenRecuperacionSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true },
  token: { type: String, required: true, unique: true },
  usado: { type: Boolean, default: false },
  fechaExpiracion: { type: Date, required: true }
}, { timestamps: true });

export default mongoose.model("TokenRecuperacion", tokenRecuperacionSchema);
