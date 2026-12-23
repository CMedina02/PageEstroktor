import { date, decimal, int, mysqlTable, primaryKey, varchar } from "drizzle-orm/mysql-core";

/** Campañas de ChatGPT Ads. El identificador es el mismo que llega en utm_campaign. */
export const campanas = mysqlTable("campanas", {
  id: varchar({ length: 120 }).primaryKey(),
  nombre: varchar({ length: 255 }).notNull(),
});

/** Resultados de cada campaña por día, en la moneda de la cuenta. */
export const cifrasAnuncios = mysqlTable(
  "cifras_anuncios",
  {
    dia: date({ mode: "string" }).notNull(),
    campanaId: varchar("campana_id", { length: 120 })
      .notNull()
      .references(() => campanas.id, { onDelete: "cascade" }),
    impresiones: int().notNull(),
    clics: int().notNull(),
    gasto: decimal({ precision: 12, scale: 2, mode: "number" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.dia, t.campanaId] })],
);
