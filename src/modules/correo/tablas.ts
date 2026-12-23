import {
  char,
  datetime,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";
import { contactos } from "@/modules/contactos/tablas";
import { BANDEJAS } from "./bandejas";

/** Copia corta de los correos recibidos; el buzón original no se modifica. */
export const correos = mysqlTable(
  "correos",
  {
    id: int().autoincrement().primaryKey(),
    /** Huella del mensaje: evita guardarlo dos veces. */
    huella: char({ length: 64 }).notNull(),
    nombre: varchar({ length: 120 }).notNull(),
    correo: varchar({ length: 254 }).notNull(),
    asunto: varchar({ length: 255 }).notNull(),
    texto: text().notNull(),
    bandeja: mysqlEnum(BANDEJAS).notNull(),
    /** Por qué quedó en su bandeja. */
    motivo: varchar({ length: 255 }).notNull(),
    /** Contacto creado con este correo; al borrarlo se borra también el correo. */
    contactoId: int("contacto_id").references(() => contactos.id, { onDelete: "cascade" }),
    recibidoEn: datetime("recibido_en").notNull(),
  },
  (t) => [
    uniqueIndex("correos_huella").on(t.huella),
    index("correos_bandeja_recibido").on(t.bandeja, t.recibidoEn),
  ],
);
