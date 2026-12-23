import {
  boolean,
  datetime,
  index,
  int,
  mediumtext,
  mysqlTable,
  text,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";

export const proyectos = mysqlTable("proyectos", {
  id: int().autoincrement().primaryKey(),
  nombre: varchar({ length: 60 }).notNull(),
  tipo: varchar({ length: 40 }).notNull(),
  texto: varchar({ length: 200 }).notNull(),
  imagen: varchar({ length: 160 }),
  alt: varchar({ length: 160 }).notNull(),
  orden: int().notNull(),
  publicado: boolean().notNull(),
});

export const articulos = mysqlTable(
  "articulos",
  {
    id: int().autoincrement().primaryKey(),
    /** Dirección del artículo; no cambia después de crearlo. */
    slug: varchar({ length: 100 }).notNull(),
    titulo: varchar({ length: 140 }).notNull(),
    resumen: varchar({ length: 200 }).notNull(),
    cuerpo: mediumtext().notNull(),
    imagen: varchar({ length: 160 }),
    alt: varchar({ length: 160 }).notNull(),
    publicado: boolean().notNull(),
    /** Primera vez que se publicó. */
    publicadoEn: datetime("publicado_en"),
    actualizadoEn: datetime("actualizado_en").notNull(),
  },
  (t) => [uniqueIndex("articulos_slug").on(t.slug), index("articulos_publicado_en").on(t.publicadoEn)],
);

/** Textos fijos de la página; cada sección se guarda como JSON. */
export const textos = mysqlTable("textos", {
  seccion: varchar({ length: 20 }).primaryKey(),
  valor: text().notNull(),
});
