import Usuario from "../models/usuario.model.js";
import { obtenerPaginacion, respuestaPaginada } from "../utils/paginacion.js";

export async function listarUsuarios(req, res, next) {
  try {
    const paginacion = obtenerPaginacion(req.query);
    const filtro = {};
    if (req.query.rol) filtro.rol = req.query.rol;
    if (req.query.tipoUsuario) filtro.tipoUsuario = req.query.tipoUsuario;
    if (req.query.activo !== undefined) filtro.activo = req.query.activo === "true" || req.query.activo === "1";
    if (req.query.buscar) {
      const texto = String(req.query.buscar).trim();
      filtro.$or = [
        { nombre: { $regex: texto, $options: "i" } },
        { correo: { $regex: texto, $options: "i" } },
        { empresa: { $regex: texto, $options: "i" } }
      ];
    }
    const resultado = await respuestaPaginada(Usuario, filtro, paginacion, { select: "-password" });
    res.json(resultado);
  } catch (error) { next(error); }
}

export async function obtenerUsuario(req, res, next) {
  try {
    const usuario = await Usuario.findById(req.params.id).select("-password");
    if (!usuario) return res.status(404).json({ mensaje: "Usuario no encontrado." });
    res.json(usuario);
  } catch (error) { next(error); }
}

export async function actualizarUsuario(req, res, next) {
  try {
    const permitidos = ["nombre", "telefono", "empresa", "activo"];
    if (req.usuario.rol === "admin") permitidos.push("rol", "tipoUsuario");
    const cambios = {};
    for (const campo of permitidos) {
      if (req.body[campo] !== undefined) cambios[campo] = req.body[campo];
    }
    if (cambios.rol && !["cliente", "admin"].includes(cambios.rol)) {
      return res.status(400).json({ mensaje: "Rol no válido." });
    }
    if (cambios.tipoUsuario && !["interno", "externo"].includes(cambios.tipoUsuario)) {
      return res.status(400).json({ mensaje: "Tipo de usuario no válido." });
    }
    if (String(req.params.id) === String(req.usuario._id) && cambios.activo === false) {
      return res.status(400).json({ mensaje: "No puedes desactivar tu propia cuenta de administrador." });
    }
    const usuario = await Usuario.findByIdAndUpdate(req.params.id, cambios, { new: true, runValidators: true }).select("-password");
    if (!usuario) return res.status(404).json({ mensaje: "Usuario no encontrado." });
    res.json({ mensaje: "Usuario actualizado.", usuario });
  } catch (error) { next(error); }
}
