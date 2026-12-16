import dotenv from "dotenv";
import mongoose from "mongoose";
import Usuario from "../models/usuario.model.js";

dotenv.config();

async function main() {
  const correo = (process.env.ADMIN_CORREO || "").toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || "";
  const nombre = process.env.ADMIN_NOMBRE || "Administrador";
  if (!process.env.MONGODB_URI) throw new Error("Falta MONGODB_URI en .env");
  if (!correo || !password) throw new Error("Define ADMIN_CORREO y ADMIN_PASSWORD en .env");
  if (password.length < 6) throw new Error("ADMIN_PASSWORD debe tener al menos 6 caracteres.");

  await mongoose.connect(process.env.MONGODB_URI);
  const existente = await Usuario.findOne({ correo });
  if (existente) {
    existente.rol = "admin";
    existente.activo = true;
    await existente.save();
    console.log(`Usuario ${correo} promovido a admin.`);
  } else {
    await Usuario.create({
      nombre,
      correo,
      tipoUsuario: "interno",
      rol: "admin",
      password
    });
    console.log(`Admin ${correo} creado.`);
  }
  await mongoose.disconnect();
}

main().catch((e) => { console.error(e.message); process.exit(1); });
