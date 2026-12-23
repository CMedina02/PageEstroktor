import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { diaMexico } from "@/lib/fechas";
import { clasificaOrigen, type Visita } from "./origen";
import { clicsWhatsapp, contactos } from "./tablas";

type Nuevo = Pick<
  typeof contactos.$inferInsert,
  "canal" | "nombre" | "telefono" | "tipo" | "ciudad" | "detalles"
>;

/** Único punto de entrada de contactos nuevos: guarda primero; los avisos van después. */
export async function guardaContacto(datos: Nuevo, visita: Visita | null) {
  await db()
    .insert(contactos)
    .values({
      ...datos,
      origen: clasificaOrigen(visita),
      procedencia: visita?.procedencia || null,
      campana: visita?.campana || null,
      creadoEn: new Date(),
    });
}

export async function cuentaClicWhatsapp(pagina: string, visita: Visita | null) {
  await db()
    .insert(clicsWhatsapp)
    .values({ dia: diaMexico(new Date()), pagina, origen: clasificaOrigen(visita), total: 1 })
    .onDuplicateKeyUpdate({ set: { total: sql`${clicsWhatsapp.total} + 1` } });
}
