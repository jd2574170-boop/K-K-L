import * as usuarios from "../services/user.service.js";
import * as auth from "../services/auth.service.js";

export async function listarUsuarios(req, res, next) {
  try {
    res.json(await usuarios.listar(req.query));
  } catch (error) { next(error); }
}

export async function obtenerUsuario(req, res, next) {
  try {
    res.json(await usuarios.obtener(req.params.id));
  } catch (error) { next(error); }
}

export async function crearUsuario(req, res, next) {
  try {
    const datos = { ...req.body, usuarioAuditoria: req.usuario ? req.usuario._id : null };
    const usuario = await usuarios.crear(datos);
    res.status(201).json({ mensaje: "Usuario creado.", usuario });
  } catch (error) { next(error); }
}

export async function actualizarUsuario(req, res, next) {
  try {
    const usuario = await usuarios.actualizar(req.params.id, req.body, req.usuario);
    res.json({ mensaje: "Usuario actualizado.", usuario });
  } catch (error) { next(error); }
}

export async function registro(req, res, next) {
  try {
    const resultado = await auth.registrar(req.body);
    res.status(201).json({ mensaje: "Cuenta creada correctamente.", ...resultado });
  } catch (error) { next(error); }
}

export async function login(req, res, next) {
  try {
    const resultado = await auth.iniciarSesion(req.body.correo, req.body.password);
    res.json({ mensaje: "Inicio de sesión correcto.", ...resultado });
  } catch (error) { next(error); }
}

export function perfil(req, res) {
  res.json({ usuario: auth.perfil(req.usuario) });
}

export async function actualizarPerfil(req, res, next) {
  try {
    const usuario = await auth.actualizarPerfil(req.usuario._id, req.body);
    res.json({ mensaje: "Perfil actualizado.", usuario });
  } catch (error) { next(error); }
}

export async function cambiarPassword(req, res, next) {
  try {
    const resultado = await auth.cambiarPassword(req.usuario._id, req.body.actual, req.body.nueva);
    res.json(resultado);
  } catch (error) { next(error); }
}

export async function recuperarPassword(req, res, next) {
  try {
    res.json(await auth.solicitarRecuperacion(req.body.correo));
  } catch (error) { next(error); }
}

export async function restablecerPassword(req, res, next) {
  try {
    const resultado = await auth.restablecerPassword(req.params.token, req.body.password);
    res.json(resultado);
  } catch (error) { next(error); }
}
