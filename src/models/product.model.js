import Parametro from "./parametro.model.js";
import CategoriaParametro from "./categoriaParametro.model.js";

/**
 * Catálogo de parámetros/análisis. Reutiliza los modelos en español;
 * "Producto" es solo un alias semántico para la capa en inglés.
 */
export { Parametro, CategoriaParametro, Parametro as Producto };
export default Parametro;
