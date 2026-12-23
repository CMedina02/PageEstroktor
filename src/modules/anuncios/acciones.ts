"use server";

import { revalidatePath } from "next/cache";
import { exigeUsuario } from "@/modules/usuarios/sesion";
import { actualizaAhora } from "./servicio";

export async function actualizarAnuncios() {
  await exigeUsuario();
  const resultado = await actualizaAhora();
  revalidatePath("/panel", "layout");
  return resultado;
}
