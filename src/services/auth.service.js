import crypto from "crypto";
import { generateToken } from "../utils/generateToken.js";
import { registrarEvento } from "../utils/bitacora.js";
import { env } from "../config/environment.js";
import { compararPassword, hashPassword } from "../utils/encrypt.js";
import {
  buscarUsuarioPorCorreo,
  crearUsuario,
  obtenerUsuarioPorId,
  obtenerUsuarioConPassword,
  actualizarUsuario,
  reemplazarPassword,
  crearTokenRecuperacion,
  buscarTokenRecuperacion,
  marcarTokenUsado
} from "../repositories/user.repository.js";

function fallo(mensaje, status = 400) {
  const error = new Error(mensaje);
  error.status = status;
  return error;
}

export function usuarioPublico(usuario) {
  return {
    id: usuario._id,
    nombre: usuario.nombre,
    correo: usuario.correo,
    telefono: usuario.telefono,
    empresa: usuario.empresa,
    tipoUsuario: usuario.tipoUsuario,
    rol: usuario.rol,
    activo: usuario.activo
  };
}

export async function registrar(datos) {
  const { nombre, correo, telefono, empresa, tipoUsuario, password } = datos;
  const existe = await buscarUsuarioPorCorreo(correo);
  if (existe) throw fallo("Ya existe una cuenta con ese correo.", 409);

  // El modelo Usuario aplica el hash en su hook pre("save").
  const usuario = await crearUsuario({
    nombre, correo, telefono, empresa, tipoUsuario, password, rol: "cliente"
  });
  await registrarEvento({
    usuario: usuario._id, accion: "REGISTRO", entidad: "Usuario", entidadId: usuario._id
  });
  return { token: generateToken(usuario), usuario: usuarioPublico(usuario) };
}

export async function iniciarSesion(correo, password) {
  const usuario = await buscarUsuarioPorCorreo(correo, { incluirPassword: true });
  if (!usuario || !usuario.activo || !(await compararPassword(password, usuario.password))) {
    throw fallo("Correo o contraseña incorrectos.", 401);
  }
  await registrarEvento({
    usuario: usuario._id, accion: "INICIO_SESION", entidad: "Usuario", entidadId: usuario._id
  });
  return { token: generateToken(usuario), usuario: usuarioPublico(usuario) };
}

export function perfil(usuario) {
  return usuarioPublico(usuario);
}

export async function actualizarPerfil(id, cambios) {
  const permitidos = ["nombre", "telefono", "empresa"];
  const datos = {};
  for (const campo of permitidos) {
    if (cambios[campo] !== undefined) datos[campo] = cambios[campo];
  }
  const usuario = await actualizarUsuario(id, datos);
  if (!usuario) throw fallo("Usuario no encontrado.", 404);
  await registrarEvento({
    usuario: id, accion: "ACTUALIZAR_PERFIL", entidad: "Usuario", entidadId: id
  });
  return usuarioPublico(usuario);
}

export async function cambiarPassword(id, actual, nueva) {
  const usuario = await obtenerUsuarioConPassword(id);
  if (!usuario || !(await compararPassword(actual, usuario.password))) {
    throw fallo("La contraseña actual no es correcta.", 401);
  }
  await reemplazarPassword(id, await hashPassword(nueva));
  await registrarEvento({
    usuario: id, accion: "CAMBIAR_PASSWORD", entidad: "Usuario", entidadId: id
  });
  return { mensaje: "Contraseña actualizada correctamente." };
}

export async function solicitarRecuperacion(correo) {
  const usuario = await buscarUsuarioPorCorreo(correo);
  const respuesta = {
    mensaje: "Si el correo está registrado, recibirás las instrucciones de recuperación."
  };
  if (!usuario || !usuario.activo) return respuesta;

  const token = crypto.randomBytes(32).toString("hex");
  const fechaExpiracion = new Date(Date.now() + env.resetTokenMinutos * 60 * 1000);
  await crearTokenRecuperacion({ usuario: usuario._id, token, fechaExpiracion });
  await registrarEvento({
    usuario: usuario._id, accion: "SOLICITAR_RECUPERACION", entidad: "Usuario", entidadId: usuario._id
  });

  if (process.env.NODE_ENV !== "production") {
    respuesta.token = token;
    respuesta.expiraEnMinutos = env.resetTokenMinutos;
  }
  return respuesta;
}

export async function restablecerPassword(token, password) {
  const registro = await buscarTokenRecuperacion(token);
  if (!registro || registro.fechaExpiracion < new Date()) {
    throw fallo("El enlace de recuperación es inválido o ya venció.");
  }
  const usuario = await obtenerUsuarioPorId(registro.usuario);
  if (!usuario) throw fallo("Usuario no encontrado.", 404);

  await reemplazarPassword(usuario._id, await hashPassword(password));
  await marcarTokenUsado(registro._id);
  await registrarEvento({
    usuario: usuario._id, accion: "RESTABLECER_PASSWORD", entidad: "Usuario", entidadId: usuario._id
  });
  return { mensaje: "Contraseña restablecida. Ya puedes iniciar sesión." };
}

export default {
  usuarioPublico,
  registrar,
  iniciarSesion,
  perfil,
  actualizarPerfil,
  cambiarPassword,
  solicitarRecuperacion,
  restablecerPassword
};
