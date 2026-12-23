import { and, desc, eq, gte, lt, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { diaMexico, hace, inicioDeMes, ZONA } from "@/lib/fechas";
import { campanas } from "@/modules/anuncios/tablas";
import { NOMBRE_CANAL, NOMBRE_ORIGEN } from "./origen";
import { clicsWhatsapp, contactos } from "./tablas";

/** Meses que se conserva un contacto. */
export const CONSERVACION = 24;

export const PERIODOS = { mes: "Este mes", anterior: "Mes pasado", todo: `Últimos ${CONSERVACION} meses` };
export type Periodo = keyof typeof PERIODOS;

export const leePeriodo = (valor: unknown): Periodo =>
  typeof valor === "string" && Object.hasOwn(PERIODOS, valor) ? (valor as Periodo) : "mes";

const FECHA = new Intl.DateTimeFormat("es-MX", {
  timeZone: ZONA,
  day: "numeric",
  month: "short",
  year: "numeric",
});
const HORA = new Intl.DateTimeFormat("es-MX", { timeZone: ZONA, dateStyle: "long", timeStyle: "short" });

function presenta(c: typeof contactos.$inferSelect, campana: string | null) {
  const { creadoEn, ...datos } = c;
  return {
    ...datos,
    /** Identificador que llegó en el enlace; `campana` es su nombre si se conoce. */
    campanaId: c.campana,
    campana: campana ?? c.campana,
    canal: NOMBRE_CANAL[c.canal],
    origen: NOMBRE_ORIGEN[c.origen],
    resumen: c.detalles || [c.tipo, c.ciudad].filter(Boolean).join(", ") || "Sin mensaje",
    dia: FECHA.format(creadoEn),
    fecha: HORA.format(creadoEn),
  };
}

/** Contacto listo para mostrarse: nombres legibles y fechas ya escritas en hora de México. */
export type Contacto = ReturnType<typeof presenta>;

/** Contactos del periodo, del más reciente al más antiguo. */
export async function listaContactos(periodo: Periodo, ahora = new Date()): Promise<Contacto[]> {
  const desde = {
    mes: inicioDeMes(ahora),
    anterior: inicioDeMes(ahora, -1),
    todo: hace(CONSERVACION, ahora),
  }[periodo];
  const hasta = periodo === "anterior" ? inicioDeMes(ahora) : undefined;
  const filas = await db()
    .select({ contacto: contactos, campana: campanas.nombre })
    .from(contactos)
    .leftJoin(campanas, eq(campanas.id, contactos.campana))
    .where(and(gte(contactos.creadoEn, desde), hasta && lt(contactos.creadoEn, hasta)))
    .orderBy(desc(contactos.creadoEn), desc(contactos.id));
  return filas.map((f) => presenta(f.contacto, f.campana));
}

/** Veces que se abrió la ventana de WhatsApp en el mes. */
export async function clicsDelMes(ahora = new Date()) {
  const [{ total }] = await db()
    .select({ total: sql<number>`coalesce(sum(${clicsWhatsapp.total}), 0)`.mapWith(Number) })
    .from(clicsWhatsapp)
    .where(gte(clicsWhatsapp.dia, diaMexico(inicioDeMes(ahora))));
  return total;
}

export async function borraContacto(id: number) {
  await db().delete(contactos).where(eq(contactos.id, id));
}

/** Borra lo que ya cumplió su plazo. Devuelve cuántos contactos se borraron. */
export async function borraVencidos(ahora = new Date()) {
  const limite = hace(CONSERVACION, ahora);
  const [resultado] = await db().delete(contactos).where(lt(contactos.creadoEn, limite));
  await db()
    .delete(clicsWhatsapp)
    .where(lt(clicsWhatsapp.dia, diaMexico(limite)));
  return resultado.affectedRows;
}
