import { drizzle, type MySql2Database } from "drizzle-orm/mysql2";
import { createPool } from "mysql2/promise";

/** La base o una transacción abierta. */
export type Conexion = MySql2Database | Parameters<Parameters<MySql2Database["transaction"]>[0]>[0];

/* En desarrollo los módulos se recargan: la conexión se conserva para no abrir una por recarga. */
const global = globalThis as { conexion?: MySql2Database };

/** Conexión a la base; se abre con la primera consulta, no al compilar. */
export function db() {
  global.conexion ??= drizzle({
    client: createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      /* las bases en la nube solo aceptan conexiones cifradas */
      ssl: process.env.DB_TLS ? { minVersion: "TLSv1.2" } : undefined,
      connectionLimit: 5,
      connectTimeout: 5000,
      timezone: "Z",
    }),
  });
  return global.conexion;
}
