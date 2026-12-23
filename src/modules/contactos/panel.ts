"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { exigeUsuario } from "@/modules/usuarios/sesion";
import { borraContacto } from "./consultas";

/** Borra un contacto a petición de la persona (derecho de cancelación) o por ser una prueba. */
export async function borrarContacto(id: unknown) {
  await exigeUsuario();
  await borraContacto(z.int().positive().parse(id));
  revalidatePath("/panel", "layout");
}
