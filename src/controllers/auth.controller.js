import crypto from "crypto";
import Usuario from "../models/usuario.model.js";
import TokenRecuperacion from "../models/tokenRecuperacion.model.js";
import { generateToken } from "../utils/generateToken.js";
import { registrarEvento } from "../utils/bitacora.js";
import { env } from "../config/environment.js";

export async function registro(req, res, next) {
  try {
    const { nombre, correo, telefono, empresa, tipoUsuario, password } = req.body;
    if (!nombre || !correo || !tipoUsuario || !password) {
      return res.status(400).json({ mensaje: "Nombre, correo, tipo de usuario y contraseña son obligatorios." });
    }
    if (!["interno", "externo"].includes(tipoUsuario)) {
      return res.status(400).json({ mensaje: "El tipo de usuario debe ser interno o externo." });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ mensaje: "La contraseña debe tener al menos 6 caracteres." });
    }

    const existe = await Usuario.findOne({ correo: String(correo).toLowerCase().trim() });
    if (existe) return res.status(409).json({ mensaje: "Ya existe una cuenta con ese correo." });

    const usuario = await Usuario.create({
      nombre, correo, telefono, empresa, tipoUsuario, password, rol: "cliente"
    });
    await registrarEvento({ usuario: usuario._id, accion: "REGISTRO", entidad: "Usuario", entidadId: usuario._id });
    res.status(201).json({
      mensaje: "Cuenta creada correctamente.",
      token: generateToken(usuario),
      usuario: usuarioPublico(usuario)
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { correo, password } = req.body;
    if (!correo || !password) return res.status(400).json({ mensaje: "Correo y contraseña son obligatorios." });

    const usuario = await Usuario.findOne({ correo: String(correo).toLowerCase().trim() }).select("+password");
    if (!usuario || !usuario.activo || !(await usuario.comprobarPassword(password))) {
      return res.status(401).json({ mensaje: "Correo o contraseña incorrectos." });
    }

    await registrarEvento({ usuario: usuario._id, accion: "INICIO_SESION", entidad: "Usuario", entidadId: usuario._id });
    res.json({ mensaje: "Inicio de sesión correcto.", token: generateToken(usuario), usuario: usuarioPublico(usuario) });
  } catch (error) {
    next(error);
  }
}

export function perfil(req, res) {
  res.json({ usuario: usuarioPublico(req.usuario) });
}

export async function actualizarPerfil(req, res, next) {
  try {
    const permitidos = ["nombre", "telefono", "empresa"];
    const cambios = {};
    for (const campo of permitidos) {
      if (req.body[campo] !== undefined) cambios[campo] = req.body[campo];
    }
    const usuario = await Usuario.findByIdAndUpdate(req.usuario._id, cambios, { new: true, runValidators: true }).select("-password");
    await registrarEvento({ usuario: req.usuario._id, accion: "ACTUALIZAR_PERFIL", entidad: "Usuario", entidadId: req.usuario._id });
    res.json({ mensaje: "Perfil actualizado.", usuario: usuarioPublico(usuario) });
  } catch (error) { next(error); }
}

export async function cambiarPassword(req, res, next) {
  try {
    const { actual, nueva } = req.body;
    if (!actual || !nueva) return res.status(400).json({ mensaje: "Debes enviar la contraseña actual y la nueva." });
    if (String(nueva).length < 6) return res.status(400).json({ mensaje: "La nueva contraseña debe tener al menos 6 caracteres." });

    const usuario = await Usuario.findById(req.usuario._id).select("+password");
    if (!usuario || !(await usuario.comprobarPassword(actual))) {
      return res.status(401).json({ mensaje: "La contraseña actual no es correcta." });
    }
    usuario.password = nueva;
    await usuario.save();
    await registrarEvento({ usuario: usuario._id, accion: "CAMBIAR_PASSWORD", entidad: "Usuario", entidadId: usuario._id });
    res.json({ mensaje: "Contraseña actualizada correctamente." });
  } catch (error) { next(error); }
}

export async function recuperarPassword(req, res, next) {
  try {
    const { correo } = req.body;
    if (!correo) return res.status(400).json({ mensaje: "El correo es obligatorio." });
    const usuario = await Usuario.findOne({ correo: String(correo).toLowerCase().trim() });

    // Respuesta uniforme para no revelar si el correo existe.
    const respuesta = { mensaje: "Si el correo está registrado, recibirás las instrucciones de recuperación." };
    if (!usuario || !usuario.activo) return res.json(respuesta);

    const token = crypto.randomBytes(32).toString("hex");
    const fechaExpiracion = new Date(Date.now() + env.resetTokenMinutos * 60 * 1000);
    await TokenRecuperacion.create({ usuario: usuario._id, token, fechaExpiracion });
    await registrarEvento({ usuario: usuario._id, accion: "SOLICITAR_RECUPERACION", entidad: "Usuario", entidadId: usuario._id });

    // En producción este token se envía por correo. Aquí se expone solo en desarrollo.
    if (process.env.NODE_ENV !== "production") {
      respuesta.token = token;
      respuesta.expiraEnMinutos = env.resetTokenMinutos;
    }
    res.json(respuesta);
  } catch (error) { next(error); }
}

export async function restablecerPassword(req, res, next) {
  try {
    const { token } = req.params;
    const { password } = req.body;
    if (!password || String(password).length < 6) {
      return res.status(400).json({ mensaje: "La nueva contraseña debe tener al menos 6 caracteres." });
    }
    const registro = await TokenRecuperacion.findOne({ token, usado: false });
    if (!registro || registro.fechaExpiracion < new Date()) {
      return res.status(400).json({ mensaje: "El enlace de recuperación es inválido o ya venció." });
    }
    const usuario = await Usuario.findById(registro.usuario);
    if (!usuario) return res.status(404).json({ mensaje: "Usuario no encontrado." });

    usuario.password = password;
    await usuario.save();
    registro.usado = true;
    await registro.save();
    await registrarEvento({ usuario: usuario._id, accion: "RESTABLECER_PASSWORD", entidad: "Usuario", entidadId: usuario._id });
    res.json({ mensaje: "Contraseña restablecida. Ya puedes iniciar sesión." });
  } catch (error) { next(error); }
}

function usuarioPublico(usuario) {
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
