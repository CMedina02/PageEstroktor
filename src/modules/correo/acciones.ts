"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { Resultado } from "@/lib/resultado";
import { exigeUsuario } from "@/modules/usuarios/sesion";
import { BANDEJAS, type Bandeja } from "./bandejas";
import { mueveCorreo, revisaAhora } from "./servicio";

export async function moverCorreo(id: number, bandeja: Bandeja) {
  await exigeUsuario();
  await mueveCorreo(z.int().positive().parse(id), z.enum(BANDEJAS).parse(bandeja));
  revalidatePath("/panel", "layout");
}

export async function revisarBuzon(): Promise<Resultado> {
  await exigeUsuario();
  const resultado = await revisaAhora();
  revalidatePath("/panel", "layout");
  return resultado;
}
