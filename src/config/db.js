import { connectDatabase } from "./database.js";

/**
 * Alias de compatibilidad de config/database.js.
 * No abre una segunda conexión: solo reutiliza connectDatabase().
 */
export { connectDatabase };
export default connectDatabase;
