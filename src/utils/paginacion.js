/**
 * Normaliza los parámetros de paginación de una petición.
 */
export function obtenerPaginacion(query = {}, limiteDefecto = 50, limiteMax = 100) {
  const pagina = Math.max(Number(query.pagina) || 1, 1);
  const limite = Math.min(Math.max(Number(query.limite) || limiteDefecto, 1), limiteMax);
  return { pagina, limite, skip: (pagina - 1) * limite };
}

/**
 * Ejecuta una consulta paginada y devuelve una respuesta homogénea:
 * { datos, total, pagina, totalPaginas }
 */
export async function respuestaPaginada(Model, filtro, { pagina, limite, skip }, opciones = {}) {
  const { populate = [], sort = { createdAt: -1 }, select = null } = opciones;
  let consulta = Model.find(filtro);
  if (select) consulta = consulta.select(select);
  for (const p of populate) consulta = consulta.populate(p);

  const [datos, total] = await Promise.all([
    consulta.sort(sort).skip(skip).limit(limite),
    Model.countDocuments(filtro)
  ]);

  return {
    datos,
    total,
    pagina,
    totalPaginas: Math.max(Math.ceil(total / limite), 1)
  };
}
