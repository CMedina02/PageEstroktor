import { mysqlTable, text, varchar } from "drizzle-orm/mysql-core";

/** Ajustes del panel; cada uno se guarda como JSON. */
export const ajustes = mysqlTable("ajustes", {
  clave: varchar({ length: 20 }).primaryKey(),
  valor: text().notNull(),
});
