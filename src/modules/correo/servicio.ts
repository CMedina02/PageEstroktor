import { createHash } from "node:crypto";
import { and, count, desc, eq, gte, lt, ne } from "drizzle-orm";
import { db, type Conexion } from "@/lib/db";
import { hace } from "@/lib/fechas";
import { registraError } from "@/lib/resultado";
import type { Palabras } from "@/modules/ajustes/esquema";
import { guardaAjuste, leeAjuste } from "@/modules/ajustes/servicio";
import { guardaContacto } from "@/modules/contactos/servicio";
import { contactos } from "@/modules/contactos/tablas";
import { FALLAS, type Bandeja } from "./bandejas";
import { hayBuzon, leeBuzon, type Mensaje } from "./buzon";
import { clasifica, esAutomatico } from "./clasifica";
import { correos } from "./tablas";
import { limpiaTexto } from "./texto";

export type Correo = typeof correos.$inferSelect;

const UN_MES = 30 * 24 * 60 * 60_000;
export const POR_PAGINA = 25;
const recorta = (texto: string, largo: number) => Array.from(texto).slice(0, largo).join("");

/** Contacto de un correo de cotización; quien ya escribió en los últimos 30 días no se repite. */
async function contactoDe(
  tx: Conexion,
  c: Pick<Correo, "nombre" | "correo" | "asunto" | "texto" | "recibidoEn">,
) {
  const [previo] = await tx
    .select({ id: contactos.id })
    .from(contactos)
    .where(
      and(
        eq(contactos.canal, "correo"),
        eq(contactos.correo, c.correo),
        gte(contactos.creadoEn, new Date(c.recibidoEn.getTime() - UN_MES)),
      ),
    )
    .limit(1);
  if (previo) return previo.id;
  return guardaContacto(
    { canal: "correo", nombre: c.nombre, correo: c.correo, detalles: `${c.asunto}\n\n${c.texto}`.trim() },
    null,
    { creadoEn: c.recibidoEn, conexion: tx },
  );
}

/** Clasifica y guarda un mensaje. Devuelve false si ya estaba guardado. */
export async function guardaCorreo(m: Mensaje, palabras: Palabras) {
  const identidad = m.idMensaje || `${m.correo} ${m.recibidoEn.toISOString()} ${m.asunto}`;
  const huella = createHash("sha256").update(identidad).digest("hex");
  const texto = limpiaTexto(m.texto, m.asunto);
  const { bandeja, motivo } = clasifica(
    { asunto: m.asunto, texto, automatico: esAutomatico(m.correo, m.encabezados) },
    palabras,
  );
  const datos = {
    huella,
    nombre: recorta(m.nombre, 120),
    correo: recorta(m.correo.toLowerCase(), 254),
    asunto: recorta(m.asunto, 255),
    texto: recorta(texto, 2000),
    bandeja,
    motivo,
    recibidoEn: m.recibidoEn,
  };
  return db().transaction(async (tx) => {
    const [repetido] = await tx.select({ id: correos.id }).from(correos).where(eq(correos.huella, huella));
    if (repetido) return false;
    const contactoId = bandeja === "cotizacion" ? await contactoDe(tx, datos) : null;
    await tx.insert(correos).values({ ...datos, contactoId });
    return true;
  });
}

const tipoDeFalla = (error: unknown) =>
  (error as { authenticationFailed?: boolean }).authenticationFailed ? "acceso" : "conexion";

let enCurso: Promise<number> | null = null;

async function lee() {
  const previo = await leeAjuste("lectura");
  const palabras = await leeAjuste("palabras");
  const avance = { buzon: previo?.buzon ?? "", ultimo: previo?.ultimo ?? 0 };
  let guardados = 0;
  try {
    const fin = await leeBuzon(previo, async (mensaje) => {
      if (await guardaCorreo(mensaje, palabras)) guardados++;
    });
    await guardaAjuste("lectura", { ...fin, fecha: new Date().toISOString(), falla: null });
    return guardados;
  } catch (error) {
    await guardaAjuste("lectura", {
      ...avance,
      fecha: new Date().toISOString(),
      falla: tipoDeFalla(error),
    }).catch(() => {});
    throw error;
  }
}

/** Trae los correos nuevos y devuelve cuántos guardó; null si no hay buzón configurado. */
export async function revisaBuzon() {
  if (!hayBuzon()) return null;
  /* si ya hay una lectura en marcha, se espera a esa en lugar de abrir otra */
  enCurso ??= lee().finally(() => (enCurso = null));
  return enCurso;
}

export const listaCorreos = (bandeja: Bandeja, pagina: number): Promise<Correo[]> =>
  db()
    .select()
    .from(correos)
    .where(eq(correos.bandeja, bandeja))
    .orderBy(desc(correos.recibidoEn), desc(correos.id))
    .limit(POR_PAGINA)
    .offset((pagina - 1) * POR_PAGINA);

export async function cuentaBandejas() {
  const filas = await db()
    .select({ bandeja: correos.bandeja, total: count() })
    .from(correos)
    .groupBy(correos.bandeja);
  const total = { cotizacion: 0, revisar: 0, descartado: 0 };
  for (const f of filas) total[f.bandeja] = f.total;
  return total;
}

/** Mueve un correo a mano. En cotización crea su contacto; al salir de ahí, lo quita. */
export async function mueveCorreo(id: number, bandeja: Bandeja) {
  await db().transaction(async (tx) => {
    const [c] = await tx.select().from(correos).where(eq(correos.id, id)).for("update");
    if (!c || c.bandeja === bandeja) return;
    const contactoId = bandeja === "cotizacion" ? await contactoDe(tx, c) : null;
    await tx.update(correos).set({ bandeja, contactoId, motivo: "Movido a mano." }).where(eq(correos.id, id));

    if (!c.contactoId) return;
    const [otro] = await tx
      .select({ id: correos.id })
      .from(correos)
      .where(and(eq(correos.contactoId, c.contactoId), ne(correos.id, id)))
      .limit(1);
    if (!otro) await tx.delete(contactos).where(eq(contactos.id, c.contactoId));
  });
}

/** Borra los correos que ya cumplieron su plazo. */
export async function borraCorreosVencidos(meses: number, ahora = new Date()) {
  const [{ affectedRows }] = await db()
    .delete(correos)
    .where(lt(correos.recibidoEn, hace(meses, ahora)));
  return affectedRows;
}

/** Lectura desde el panel: devuelve el aviso para la persona. */
export async function revisaAhora() {
  try {
    const nuevos = await revisaBuzon();
    if (nuevos === null) return { ok: false, mensaje: "Aún no hay un buzón configurado." };
    return {
      ok: true,
      mensaje: nuevos
        ? `${nuevos} ${nuevos === 1 ? "correo nuevo" : "correos nuevos"}.`
        : "No hay correos nuevos.",
    };
  } catch (error) {
    registraError("correo: leer", error);
    return { ok: false, mensaje: FALLAS[tipoDeFalla(error)] };
  }
}
