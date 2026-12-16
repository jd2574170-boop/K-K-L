import dotenv from "dotenv";
import mongoose from "mongoose";
import Usuario from "../models/usuario.model.js";
import Parametro from "../models/parametro.model.js";
import Solicitud from "../models/solicitud.model.js";
import Pago from "../models/pago.model.js";

dotenv.config();

// Migra todos los valores monetarios a pesos colombianos (COP).
// 1) Catálogo de parámetros: todos los preciosBase pasan a PRECIO (15.000 COP).
// 2) Solicitudes de clientes externos: valorTotal = nº de pruebas (análisis) x PRECIO.
//    Las solicitudes internas se dejan en 0 (no pagan).
//    Los precios de los análisis snapshot también se actualizan a PRECIO.
// 3) Pagos: cada valor se ajusta al valorTotal de su solicitud.
const PRECIO = Number(process.env.PRECIO_POR_PRUEBA) || 15000;

async function main() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) throw new Error("Falta MONGODB_URI en .env");
  await mongoose.connect(mongoUri);
  console.log(`Migrando valores a COP (precio por prueba: ${PRECIO})...`);

  // 1) Catálogo de parámetros
  const parametros = await Parametro.updateMany({}, { $set: { precioBase: PRECIO } });
  console.log(`Parámetros actualizados: ${parametros.modifiedCount}`);

  // 2) Solicitudes de clientes externos
  const externos = await Usuario.find({ tipoUsuario: "externo" }).select("_id");
  const idsExternos = externos.map((u) => u._id);

  const solicitudes = await Solicitud.find({ cliente: { $in: idsExternos } });
  let actualizadas = 0;
  for (const solicitud of solicitudes) {
    solicitud.valorTotal = solicitud.analisis.length * PRECIO;
    for (const analisis of solicitud.analisis) analisis.precio = PRECIO;
    await solicitud.save();
    actualizadas += 1;
  }
  console.log(`Solicitudes de clientes externos recalculadas: ${actualizadas}`);

  // Los análisis snapshot de las solicitudes internas también quedan con el precio de referencia.
  await Solicitud.updateMany(
    { "analisis.precio": { $ne: PRECIO } },
    { $set: { "analisis.$[el].precio": PRECIO } },
    { arrayFilters: [{ "el.precio": { $ne: PRECIO } }] }
  );

  // 3) Pagos: alineados al valorTotal de su solicitud
  const pagos = await Pago.find({});
  let pagosAjustados = 0;
  for (const pago of pagos) {
    const solicitud = await Solicitud.findById(pago.solicitud).select("valorTotal");
    const nuevoValor = solicitud ? solicitud.valorTotal : PRECIO;
    if (pago.valor !== nuevoValor) {
      pago.valor = nuevoValor;
      await pago.save();
      pagosAjustados += 1;
    }
  }
  console.log(`Pagos ajustados: ${pagosAjustados}`);

  console.log("Migración a COP completada.");
  await mongoose.disconnect();
}

main().catch((error) => { console.error(error.message); process.exit(1); });
