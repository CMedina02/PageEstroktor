import { and, eq, gte, lt, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { diaMexico, inicioDeMes } from "@/lib/fechas";
import { registraError, type Resultado } from "@/lib/resultado";
import { guardaAjuste, leeAjuste } from "@/modules/ajustes/servicio";
import { ClaveRechazada, hayClave, leeCifras, type Cifra } from "./api";
import { campanas, cifrasAnuncios } from "./tablas";

export const FALLAS = {
  acceso: "Ads Manager rechazó la clave. Avisa a Sistemas.",
  conexion: "No se pudo consultar Ads Manager. Se muestran las últimas cifras guardadas.",
};
const tipoDeFalla = (error: unknown) => (error instanceof ClaveRechazada ? "acceso" : "conexion");

/** Reemplaza las cifras desde un día: las de fechas recientes pueden cambiar después. */
export async function guardaCifras(desde: string, cifras: Cifra[]) {
  await db().transaction(async (tx) => {
    await tx.delete(cifrasAnuncios).where(gte(cifrasAnuncios.dia, desde));
    if (!cifras.length) return;
    const nombres = new Map(cifras.map((c) => [c.campanaId, c.nombre.slice(0, 255)]));
    await tx
      .insert(campanas)
      .values([...nombres].map(([id, nombre]) => ({ id, nombre })))
      .onDuplicateKeyUpdate({ set: { nombre: sql`values(${campanas.nombre})` } });
    await tx.insert(cifrasAnuncios).values(
      cifras.map(({ dia, campanaId, impresiones, clics, gasto }) => ({
        dia,
        campanaId,
        impresiones,
        clics,
        gasto,
      })),
    );
  });
}

let enCurso: Promise<number> | null = null;

async function actualiza() {
  const previo = await leeAjuste("anuncios");
  try {
    const desde = diaMexico(inicioDeMes(new Date(), -1));
    const { moneda, cifras } = await leeCifras(desde);
    await guardaCifras(desde, cifras);
    await guardaAjuste("anuncios", { moneda, fecha: new Date().toISOString(), falla: null });
    return cifras.length;
  } catch (error) {
    await guardaAjuste("anuncios", {
      moneda: previo?.moneda ?? null,
      fecha: previo?.fecha ?? null,
      falla: tipoDeFalla(error),
    }).catch(() => {});
    throw error;
  }
}

/** Trae las cifras de este mes y el pasado; null si aún no hay clave. */
export async function actualizaAnuncios() {
  if (!hayClave()) return null;
  enCurso ??= actualiza().finally(() => (enCurso = null));
  return enCurso;
}

/** Actualización desde el panel: devuelve el aviso para la persona. */
export async function actualizaAhora(): Promise<Resultado> {
  try {
    const filas = await actualizaAnuncios();
    if (filas === null) return { ok: false, mensaje: "Falta conectar Ads Manager." };
    return { ok: true, mensaje: "Cifras actualizadas." };
  } catch (error) {
    registraError("anuncios: actualizar", error);
    return { ok: false, mensaje: FALLAS[tipoDeFalla(error)] };
  }
}

/** Cifras de un mes; `meses` es 0 para el actual y -1 para el anterior. */
export const cifrasDelMes = (meses: number, ahora = new Date()): Promise<Cifra[]> =>
  db()
    .select({
      dia: cifrasAnuncios.dia,
      campanaId: cifrasAnuncios.campanaId,
      nombre: campanas.nombre,
      impresiones: cifrasAnuncios.impresiones,
      clics: cifrasAnuncios.clics,
      gasto: cifrasAnuncios.gasto,
    })
    .from(cifrasAnuncios)
    .innerJoin(campanas, eq(campanas.id, cifrasAnuncios.campanaId))
    .where(
      and(
        gte(cifrasAnuncios.dia, diaMexico(inicioDeMes(ahora, meses))),
        lt(cifrasAnuncios.dia, diaMexico(inicioDeMes(ahora, meses + 1))),
      ),
    );
