import dotenv from "dotenv";
import mongoose from "mongoose";
import Usuario from "../models/usuario.model.js";
import CategoriaParametro from "../models/categoriaParametro.model.js";
import Parametro from "../models/parametro.model.js";
import Muestra from "../models/muestra.model.js";

dotenv.config();

const CATEGORIAS = [
  { nombre: "Composición proximal", descripcion: "Humedad, proteína, grasa, cenizas y carbohidratos." },
  { nombre: "Minerales", descripcion: "Contenido de minerales esenciales." },
  { nombre: "Vitaminas", descripcion: "Vitaminas liposolubles e hidrosolubles." }
];

const PARAMETROS = [
  { codigo: "HUM", nombre: "Humedad", unidad: "%", precioBase: 15000, categoria: "Composición proximal" },
  { codigo: "PRO", nombre: "Proteína total", unidad: "g/100 g", precioBase: 15000, categoria: "Composición proximal" },
  { codigo: "GRAS", nombre: "Grasa total", unidad: "g/100 g", precioBase: 15000, categoria: "Composición proximal" },
  { codigo: "CEN", nombre: "Cenizas", unidad: "g/100 g", precioBase: 15000, categoria: "Composición proximal" },
  { codigo: "CHO", nombre: "Carbohidratos totales", unidad: "g/100 g", precioBase: 15000, categoria: "Composición proximal" },
  { codigo: "KCAL", nombre: "Valor energético", unidad: "kcal/100 g", precioBase: 15000, categoria: "Composición proximal" },
  { codigo: "SOD", nombre: "Sodio", unidad: "mg/100 g", precioBase: 15000, categoria: "Minerales" },
  { codigo: "CAL", nombre: "Calcio", unidad: "mg/100 g", precioBase: 15000, categoria: "Minerales" },
  { codigo: "HIERRO", nombre: "Hierro", unidad: "mg/100 g", precioBase: 15000, categoria: "Minerales" },
  { codigo: "VITC", nombre: "Vitamina C", unidad: "mg/100 g", precioBase: 15000, categoria: "Vitaminas" },
  { codigo: "VITA", nombre: "Vitamina A", unidad: "UI/100 g", precioBase: 15000, categoria: "Vitaminas" }
];

async function main() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) throw new Error("Falta MONGODB_URI en .env");
  await mongoose.connect(mongoUri);

  // Admin inicial
  const correoAdmin = (process.env.ADMIN_CORREO || "admin@sena.edu.co").toLowerCase().trim();
  const passwordAdmin = process.env.ADMIN_PASSWORD || "Admin123*";
  const nombreAdmin = process.env.ADMIN_NOMBRE || "Administrador";
  let admin = await Usuario.findOne({ correo: correoAdmin });
  if (!admin) {
    admin = await Usuario.create({
      nombre: nombreAdmin, correo: correoAdmin, tipoUsuario: "interno", rol: "admin", password: passwordAdmin
    });
    console.log(`Admin creado: ${correoAdmin}`);
  } else {
    admin.rol = "admin";
    admin.activo = true;
    await admin.save();
    console.log(`Admin existente actualizado: ${correoAdmin}`);
  }

  // Categorías
  const categorias = {};
  for (const cat of CATEGORIAS) {
    const doc = await CategoriaParametro.findOneAndUpdate(
      { nombre: cat.nombre }, cat, { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    categorias[cat.nombre] = doc._id;
  }
  console.log(`Categorías listas: ${Object.keys(categorias).length}`);

  // Parámetros
  for (const p of PARAMETROS) {
    await Parametro.findOneAndUpdate(
      { codigo: p.codigo },
      { ...p, categoria: categorias[p.categoria], disponible: true },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
  }
  console.log(`Parámetros listos: ${PARAMETROS.length}`);

  // Usuarios demo
  const demos = [
    { nombre: "Cliente Interno SENA", correo: "cliente@sena.edu.co", tipoUsuario: "interno", password: "Cliente123*" },
    { nombre: "Empresa Externa Demo", correo: "externo@empresa.com", empresa: "Empresa Demo SAS", tipoUsuario: "externo", password: "Externo123*" }
  ];
  for (const demo of demos) {
    let usuario = await Usuario.findOne({ correo: demo.correo });
    if (!usuario) {
      usuario = await Usuario.create({ ...demo, rol: "cliente" });
      console.log(`Cliente demo creado: ${demo.correo}`);
    }
    const tieneMuestra = await Muestra.findOne({ propietario: usuario._id });
    if (!tieneMuestra) {
      await Muestra.create({
        codigo: `M-DEMO-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
        nombreProducto: "Producto de ejemplo",
        descripcion: "Muestra creada por el seed de demostración.",
        categoria: "Alimento procesado",
        lote: "L-DEMO-001",
        propietario: usuario._id
      });
    }
  }

  console.log("Seed de demostración completado.");
  await mongoose.disconnect();
}

main().catch((error) => { console.error(error.message); process.exit(1); });
