import {
  listarUsuarios,
  obtenerUsuarioPorId,
  buscarUsuarioPorCorreo,
  crearUsuario,
  actualizarUsuario
} from "../repositories/user.repository.js";
import { registrarEvento } from "../utils/bitacora.js";
import { formatearFechaHora } from "../utils/formatDate.js";

function fallo(mensaje, status = 400) {
  const error = new Error(mensaje);
  error.status = status;
  return error;
}

export async function listar(query = {}) {
  return listarUsuarios(query);
}

export async function obtener(id) {
  const usuario = await obtenerUsuarioPorId(id);
  if (!usuario) throw fallo("Usuario no encontrado.", 404);
  return usuario;
}

/** Devuelve el usuario sin password y con la fecha de creación en español. */
export function presentar(usuario) {
  const plano = typeof usuario.toObject === "function" ? usuario.toObject() : { ...usuario };
  delete plano.password;
  return {
    ...plano,
    id: plano._id,
    fechaCreacion: formatearFechaHora(plano.createdAt)
  };
}

export async function crear(datos) {
  if (!datos.tipoUsuario || !["interno", "externo"].includes(datos.tipoUsuario)) {
    throw fallo("El tipo de usuario debe ser interno o externo.");
  }
  const existe = await buscarUsuarioPorCorreo(datos.correo);
  if (existe) throw fallo("Ya existe una cuenta con ese correo.", 409);

  const usuario = await crearUsuario({
    nombre: datos.nombre,
    correo: datos.correo,
    telefono: datos.telefono || "",
    empresa: datos.empresa || "",
    tipoUsuario: datos.tipoUsuario,
    password: datos.password,
    rol: datos.rol || "cliente",
    activo: datos.activo === undefined ? true : datos.activo
  });
  await registrarEvento({
    usuario: datos.usuarioAuditoria || null,
    accion: "CREAR_USUARIO",
    entidad: "Usuario",
    entidadId: usuario._id
  });
  return presentar(usuario);
}

export async function actualizar(id, datos, usuarioActual = null) {
  const permitidos = ["nombre", "telefono", "empresa", "activo"];
  if (usuarioActual && usuarioActual.rol === "admin") permitidos.push("rol", "tipoUsuario");
  const cambios = {};
  for (const campo of permitidos) {
    if (datos[campo] !== undefined) cambios[campo] = datos[campo];
  }
  if (cambios.rol && !["cliente", "admin"].includes(cambios.rol)) throw fallo("Rol no válido.");
  if (cambios.tipoUsuario && !["interno", "externo"].includes(cambios.tipoUsuario)) {
    throw fallo("Tipo de usuario no válido.");
  }
  if (usuarioActual && String(id) === String(usuarioActual._id) && cambios.activo === false) {
    throw fallo("No puedes desactivar tu propia cuenta de administrador.");
  }

  const usuario = await actualizarUsuario(id, cambios);
  if (!usuario) throw fallo("Usuario no encontrado.", 404);
  await registrarEvento({
    usuario: usuarioActual ? usuarioActual._id : null,
    accion: "ACTUALIZAR_USUARIO",
    entidad: "Usuario",
    entidadId: usuario._id
  });
  return presentar(usuario);
}

export default { listar, obtener, presentar, crear, actualizar };
