import Usuario from "../models/user.model.js";
import TokenRecuperacion from "../models/tokenRecuperacion.model.js";
import { obtenerPaginacion, respuestaPaginada } from "../utils/paginacion.js";

export function construirFiltroUsuarios(query = {}) {
  const filtro = {};
  if (query.rol) filtro.rol = query.rol;
  if (query.tipoUsuario) filtro.tipoUsuario = query.tipoUsuario;
  if (query.activo !== undefined) filtro.activo = query.activo === "true" || query.activo === "1";
  if (query.buscar) {
    const texto = String(query.buscar).trim();
    filtro.$or = [
      { nombre: { $regex: texto, $options: "i" } },
      { correo: { $regex: texto, $options: "i" } },
      { empresa: { $regex: texto, $options: "i" } }
    ];
  }
  return filtro;
}

export async function listarUsuarios(query = {}) {
  const paginacion = obtenerPaginacion(query);
  return respuestaPaginada(Usuario, construirFiltroUsuarios(query), paginacion, {
    select: "-password",
    sort: { createdAt: -1 }
  });
}

export async function obtenerUsuarioPorId(id) {
  return Usuario.findById(id).select("-password");
}

export async function obtenerUsuarioConPassword(id) {
  return Usuario.findById(id).select("+password");
}

export async function buscarUsuarioPorCorreo(correo, { incluirPassword = false } = {}) {
  const consulta = Usuario.findOne({ correo: String(correo).toLowerCase().trim() });
  return incluirPassword ? consulta.select("+password") : consulta.select("-password");
}

export async function crearUsuario(datos) {
  return Usuario.create(datos);
}

export async function actualizarUsuario(id, cambios) {
  return Usuario.findByIdAndUpdate(id, cambios, { new: true, runValidators: true }).select("-password");
}

/** Actualiza el password con updateOne para no volver a aplicar el hook de hash del modelo. */
export async function reemplazarPassword(id, hash) {
  return Usuario.updateOne({ _id: id }, { $set: { password: hash } }, { runValidators: true });
}

export async function crearTokenRecuperacion(datos) {
  return TokenRecuperacion.create(datos);
}

export async function buscarTokenRecuperacion(token) {
  return TokenRecuperacion.findOne({ token, usado: false });
}

export async function marcarTokenUsado(id) {
  return TokenRecuperacion.findByIdAndUpdate(id, { usado: true }, { new: true });
}

export default {
  construirFiltroUsuarios,
  listarUsuarios,
  obtenerUsuarioPorId,
  obtenerUsuarioConPassword,
  buscarUsuarioPorCorreo,
  crearUsuario,
  actualizarUsuario,
  reemplazarPassword,
  crearTokenRecuperacion,
  buscarTokenRecuperacion,
  marcarTokenUsado
};
