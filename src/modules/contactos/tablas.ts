import {
  date,
  datetime,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";
import { CANALES, ORIGENES } from "./origen";

export const contactos = mysqlTable(
  "contactos",
  {
    id: int().autoincrement().primaryKey(),
    canal: mysqlEnum(CANALES).notNull(),
    origen: mysqlEnum(ORIGENES).notNull(),
    /** Sitio desde el que llegó la visita, solo el dominio. */
    procedencia: varchar({ length: 120 }),
    campana: varchar({ length: 120 }),
    nombre: varchar({ length: 120 }).notNull(),
    telefono: varchar({ length: 15 }),
    correo: varchar({ length: 254 }),
    tipo: varchar({ length: 60 }),
    ciudad: varchar({ length: 120 }),
    detalles: text(),
    /** En UTC. */
    creadoEn: datetime("creado_en").notNull(),
  },
  (t) => [index("contactos_creado_en").on(t.creadoEn)],
);

/** Total de aperturas de la ventana de WhatsApp; no guarda nada de la persona. */
export const clicsWhatsapp = mysqlTable(
  "clics_whatsapp",
  {
    id: int().autoincrement().primaryKey(),
    /** Día en hora del centro de México. */
    dia: date({ mode: "string" }).notNull(),
    pagina: varchar({ length: 120 }).notNull(),
    origen: mysqlEnum(ORIGENES).notNull(),
    total: int().notNull(),
  },
  (t) => [uniqueIndex("clics_dia_pagina_origen").on(t.dia, t.pagina, t.origen)],
);
