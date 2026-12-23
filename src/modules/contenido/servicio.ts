import { asc, desc, eq, max } from "drizzle-orm";
import { cache } from "react";
import type { z } from "zod";
import { db } from "@/lib/db";
import { EJEMPLO } from "./ejemplo";
import {
  esquemaTextos,
  type Carga,
  type esquemaArticulo,
  type esquemaProyecto,
  type Seccion,
  type Textos,
} from "./esquema";
import { articulos, proyectos, textos } from "./tablas";

/** Lee una sección de la página; si aún no se carga, usa el ejemplo. */
export async function leeTexto<S extends Seccion>(seccion: S): Promise<Textos[S]> {
  const [fila] = await db().select().from(textos).where(eq(textos.seccion, seccion));
  return fila ? (esquemaTextos[seccion].parse(JSON.parse(fila.valor)) as Textos[S]) : EJEMPLO[seccion];
}

export async function guardaTexto(seccion: Seccion, dato: unknown) {
  const valor = JSON.stringify(dato);
  await db().insert(textos).values({ seccion, valor }).onDuplicateKeyUpdate({ set: { valor } });
}

/* ---------- proyectos ---------- */

export type Proyecto = typeof proyectos.$inferSelect;

export const listaProyectos = (): Promise<Proyecto[]> =>
  db().select().from(proyectos).orderBy(asc(proyectos.orden), asc(proyectos.id));

export const proyectosPublicados = (): Promise<Proyecto[]> =>
  db()
    .select()
    .from(proyectos)
    .where(eq(proyectos.publicado, true))
    .orderBy(asc(proyectos.orden), asc(proyectos.id));

export async function buscaProyecto(id: number): Promise<Proyecto | undefined> {
  return (await db().select().from(proyectos).where(eq(proyectos.id, id)))[0];
}

/** Crea o actualiza; los nuevos van al final. Devuelve su número. */
export async function guardaProyecto(id: number | null, datos: z.infer<typeof esquemaProyecto>) {
  if (id) {
    await db().update(proyectos).set(datos).where(eq(proyectos.id, id));
    return id;
  }
  const [{ ultimo }] = await db()
    .select({ ultimo: max(proyectos.orden) })
    .from(proyectos);
  const [{ insertId }] = await db()
    .insert(proyectos)
    .values({ ...datos, orden: (ultimo ?? 0) + 1 });
  return insertId;
}

/** Mueve un proyecto un lugar y vuelve a numerar la lista. */
export async function mueveProyecto(id: number, pasos: 1 | -1) {
  await db().transaction(async (tx) => {
    const lista = await tx
      .select({ id: proyectos.id })
      .from(proyectos)
      .orderBy(asc(proyectos.orden), asc(proyectos.id))
      .for("update");
    const desde = lista.findIndex((p) => p.id === id);
    const hasta = desde + pasos;
    if (desde < 0 || hasta < 0 || hasta >= lista.length) return;
    [lista[desde], lista[hasta]] = [lista[hasta], lista[desde]];
    for (const [i, p] of lista.entries()) {
      await tx
        .update(proyectos)
        .set({ orden: i + 1 })
        .where(eq(proyectos.id, p.id));
    }
  });
}

export async function publicaProyecto(id: number, publicado: boolean) {
  await db().update(proyectos).set({ publicado }).where(eq(proyectos.id, id));
}

/* ---------- blog ---------- */

export type Articulo = typeof articulos.$inferSelect;

/** Todos, con los borradores nuevos primero. */
export const listaArticulos = (): Promise<Articulo[]> =>
  db()
    .select()
    .from(articulos)
    .orderBy(asc(articulos.publicado), desc(articulos.publicadoEn), desc(articulos.id));

export const articulosPublicados = (): Promise<Articulo[]> =>
  db()
    .select()
    .from(articulos)
    .where(eq(articulos.publicado, true))
    .orderBy(desc(articulos.publicadoEn), desc(articulos.id));

export async function buscaArticulo(id: number): Promise<Articulo | undefined> {
  return (await db().select().from(articulos).where(eq(articulos.id, id)))[0];
}

/** Artículo público por su dirección; un borrador no existe para el visitante. */
export const articuloPublicado = cache(async (slug: string): Promise<Articulo | undefined> => {
  if (!/^[a-z0-9-]{1,100}$/.test(slug)) return undefined;
  const [articulo] = await db().select().from(articulos).where(eq(articulos.slug, slug));
  return articulo?.publicado ? articulo : undefined;
});

export async function creaArticulo(slug: string, datos: z.infer<typeof esquemaArticulo>) {
  const ahora = new Date();
  const [{ insertId }] = await db()
    .insert(articulos)
    .values({ ...datos, slug, publicadoEn: datos.publicado ? ahora : null, actualizadoEn: ahora });
  return insertId;
}

/** Actualiza; la fecha de publicación se pone la primera vez y ya no cambia. */
export async function actualizaArticulo(id: number, datos: Partial<z.infer<typeof esquemaArticulo>>) {
  const actual = await buscaArticulo(id);
  if (!actual) return;
  const ahora = new Date();
  const publicadoEn = actual.publicadoEn ?? (datos.publicado ? ahora : null);
  await db()
    .update(articulos)
    .set({ ...datos, publicadoEn, actualizadoEn: ahora })
    .where(eq(articulos.id, id));
}

/* ---------- carga inicial ---------- */

/** Carga el contenido inicial. Si ya hay contenido no toca nada y devuelve false. */
export async function cargaContenido({ obras, articulos: blog, ...secciones }: Carga) {
  return db().transaction(async (tx) => {
    for (const tabla of [textos, proyectos, articulos]) {
      if ((await tx.select().from(tabla).limit(1)).length) return false;
    }
    await tx
      .insert(textos)
      .values(Object.entries(secciones).map(([seccion, dato]) => ({ seccion, valor: JSON.stringify(dato) })));
    if (obras.length) {
      await tx.insert(proyectos).values(obras.map((o, i) => ({ ...o, orden: i + 1, publicado: true })));
    }
    if (blog.length) {
      await tx.insert(articulos).values(
        blog.map(({ fecha, ...a }) => {
          const dia = new Date(`${fecha}T18:00:00Z`);
          return { ...a, publicado: true, publicadoEn: dia, actualizadoEn: dia };
        }),
      );
    }
    return true;
  });
}
