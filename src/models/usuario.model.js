import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const usuarioSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true, maxlength: 100 },
  correo: { type: String, required: true, unique: true, lowercase: true, trim: true },
  telefono: { type: String, trim: true, default: "" },
  empresa: { type: String, trim: true, default: "" },
  tipoUsuario: { type: String, enum: ["interno", "externo"], required: true },
  rol: { type: String, enum: ["cliente", "admin"], default: "cliente" },
  password: { type: String, required: true, minlength: 6, select: false },
  activo: { type: Boolean, default: true }
}, { timestamps: true });

usuarioSchema.pre("save", async function () {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

usuarioSchema.methods.comprobarPassword = function (password) {
  return bcrypt.compare(password, this.password);
};

export default mongoose.model("Usuario", usuarioSchema);
