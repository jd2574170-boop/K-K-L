import app from "./app.js";
import { env } from "./config/environment.js";
import { connectDatabase } from "./config/database.js";

async function iniciarServidor() {
  try {
    await connectDatabase();
    const servidor = app.listen(env.port, () => {
      console.log(`Servidor funcionando en http://localhost:${env.port}`);
    });
    const cierre = () => {
      servidor.close(() => process.exit(0));
      setTimeout(() => process.exit(0), 5000).unref();
    };
    process.on("SIGINT", cierre);
    process.on("SIGTERM", cierre);
  } catch (error) {
    console.error("No se pudo iniciar el servidor:", error.message);
    process.exit(1);
  }
}

process.on("unhandledRejection", (error) => {
  console.error("Unhandled rejection:", error);
});

iniciarServidor();
