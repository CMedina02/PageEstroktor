import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { esquemaAjustes, INICIALES, type Ajustes } from "./esquema";
import { ajustes } from "./tablas";

/** Lee un ajuste; si nunca se guardó, devuelve el inicial. */
export async function leeAjuste<A extends keyof Ajustes>(clave: A) {
  const [fila] = await db().select().from(ajustes).where(eq(ajustes.clave, clave));
  const valor = fila ? esquemaAjustes[clave].parse(JSON.parse(fila.valor)) : INICIALES[clave];
  return valor as Ajustes[A] | (typeof INICIALES)[A];
}

export async function guardaAjuste<A extends keyof Ajustes>(clave: A, dato: Ajustes[A]) {
  const valor = JSON.stringify(dato);
  await db().insert(ajustes).values({ clave, valor }).onDuplicateKeyUpdate({ set: { valor } });
}
