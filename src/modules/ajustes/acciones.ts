"use server";

import { revalidatePath } from "next/cache";
import type { z } from "zod";
import { registraError, type Resultado } from "@/lib/resultado";
import { exigeUsuario } from "@/modules/usuarios/sesion";
import { esquemaAjustes, type Ajustes } from "./esquema";
import { guardaAjuste } from "./servicio";

async function guarda<A extends "palabras" | "whatsapp">(
  clave: A,
  lectura: z.ZodSafeParseResult<Ajustes[A]>,
  mensaje: string,
): Promise<Resultado> {
  if (!lectura.success) {
    const [{ message, path }] = lectura.error.issues;
    return { ok: false, mensaje: message, campo: String(path[0]) };
  }
  try {
    await guardaAjuste(clave, lectura.data);
    revalidatePath("/panel/ajustes");
    return { ok: true, mensaje };
  } catch (error) {
    registraError(`ajustes: guardar ${clave}`, error);
    return { ok: false, mensaje: "No se pudo guardar. Inténtalo de nuevo." };
  }
}

/* una palabra por renglón, sin renglones vacíos ni repetidas */
const lista = (valor: FormDataEntryValue | null) => [
  ...new Set(
    String(valor ?? "")
      .split("\n")
      .map((v) => v.trim())
      .filter(Boolean),
  ),
];

export async function guardarPalabras(_: Resultado | null, f: FormData) {
  await exigeUsuario();
  const palabras = {
    intencion: lista(f.get("intencion")),
    producto: lista(f.get("producto")),
    exclusion: lista(f.get("exclusion")),
  };
  return guarda(
    "palabras",
    esquemaAjustes.palabras.safeParse(palabras),
    "Guardado. Se usará con los correos que lleguen.",
  );
}

export async function guardarWhatsapp(_: Resultado | null, f: FormData) {
  await exigeUsuario();
  return guarda("whatsapp", esquemaAjustes.whatsapp.safeParse(Object.fromEntries(f)), "Número guardado.");
}
