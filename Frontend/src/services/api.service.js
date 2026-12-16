/**
 * @fileoverview /services/api.service.js
 * Las 4 funciones con las que se consume CUALQUIER API: get, post, put y delete.
 *
 * Cada una es una funcion suelta (no un objeto con metodos) para que en la vista
 * se lean cortas y directas:
 *
 *   import { get, post, put } from "@/services/api.service";
 *
 *   const registros = await get("/recurso");
 *   await post("/recurso", { nombre, descripcion });
 *   await put(`/recurso/${id}`, { nombre, descripcion });
 *
 * Dos detalles importantes:
 *
 * 1. Devuelven directamente el "data" de la respuesta. Axios entrega un objeto
 *    grande ({ data, status, headers... }) del que casi siempre solo interesa
 *    "data"; desempacarlo aqui evita escribir "const { data } = ..." en cada vista.
 *
 * 2. NO llevan try/catch. Si el servidor falla, el error sube hasta quien llamo
 *    a la funcion, que es la vista, y ahi se decide que mensaje mostrar. El
 *    error ya viene ordenado como { status, mensaje, errores } gracias al
 *    interceptor de /plugins/axios.js.
 */
import api from "@/plugins/axios";

/**
 * LEER datos.
 *
 * Solo recibe la URL. Si algun dia se necesita filtrar, el filtro se escribe
 * dentro de la misma URL: get("/recurso?status=0").
 *
 * @param {string} url - ruta relativa al backend. Ej: "/recurso"
 * @returns {Promise<any>} lo que respondio el backend
 */
export const get = async (url) => {
  const { data } = await api.get(url);
  return data;
};

/**
 * CREAR un registro.
 * @param {string} url - Ej: "/recurso"
 * @param {Object} datos - cuerpo que se envia en formato JSON
 * @returns {Promise<any>}
 */
export const post = async (url, datos) => {
  const { data } = await api.post(url, datos);
  return data;
};

/**
 * ACTUALIZAR un registro.
 * El cuerpo es opcional: hay endpoints que solo cambian un estado y les basta
 * con el id que va en la URL. Ej: put(`/recurso/inactive/${id}`)
 * @param {string} url - Ej: "/recurso/123"
 * @param {Object} [datos]
 * @returns {Promise<any>}
 */
export const put = async (url, datos = {}) => {
  const { data } = await api.put(url, datos);
  return data;
};

/**
 * BORRAR un registro.
 *
 * Se llama "del" y no "delete" porque delete es una palabra reservada de
 * JavaScript y no se puede usar como nombre de variable.
 *
 * Si la API usa borrado logico en vez de DELETE, se puede usar put() sobre el
 * endpoint que cambie el estado del registro.
 *
 * @param {string} url - Ej: "/recurso/123"
 * @returns {Promise<any>}
 */
export const del = async (url) => {
  const { data } = await api.delete(url);
  return data;
};
