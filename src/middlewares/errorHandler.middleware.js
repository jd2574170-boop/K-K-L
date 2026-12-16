export function noEncontrado(req, res) {
  res.status(404).json({ mensaje: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
}

export function manejarErrores(error, req, res, next) {
  console.error(error);
  if (error.code === "LIMIT_FILE_SIZE" || error.code === "LIMIT_UNEXPECTED_FILE") {
    return res.status(400).json({ mensaje: "Archivo demasiado grande o campo no esperado. Máximo 5 MB en PDF, PNG, JPG o WEBP." });
  }
  if (error.code === 11000) {
    return res.status(409).json({ mensaje: "Ya existe un registro con uno de los datos únicos." });
  }
  if (error.name === "ValidationError") {
    return res.status(400).json({ mensaje: "Datos inválidos.", detalle: error.message });
  }
  if (error.name === "CastError") {
    return res.status(400).json({ mensaje: "El identificador enviado no es válido." });
  }
  res.status(error.status || 500).json({
    mensaje: error.status ? error.message : "Error interno del servidor."
  });
}
