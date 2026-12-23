"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ipVisitante } from "@/lib/ip";
import { olvida, permite } from "@/lib/limite";
import { auth } from "./auth";

export type Intento = { mensaje: string; correo: string };

const CUARTO_DE_HORA = 15 * 60_000;
const esquema = z.object({
  correo: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  contrasena: z.string().min(1).max(128),
});

export async function entrar(_: Intento | null, formulario: FormData): Promise<Intento> {
  const correo = String(formulario.get("correo") ?? "").slice(0, 254);
  const falla = (mensaje: string): Intento => ({ mensaje, correo });

  const lectura = esquema.safeParse(Object.fromEntries(formulario));
  if (!lectura.success) return falla("Correo o contraseña incorrectos.");
  const { data } = lectura;

  /* el intento se cuenta antes de comprobar, para que muchos simultáneos no pasen el límite */
  const cuenta = `acceso:${data.correo}`;
  if (
    !permite(`acceso-ip:${await ipVisitante()}`, 20, CUARTO_DE_HORA) ||
    !permite(cuenta, 5, CUARTO_DE_HORA)
  ) {
    return falla("Demasiados intentos. Espera 15 minutos.");
  }
  try {
    await auth().api.signInEmail({
      body: { email: data.correo, password: data.contrasena },
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError && error.statusCode === 401)
      return falla("Correo o contraseña incorrectos.");
    const { cause, name } = error as { cause?: { code?: string }; name?: string };
    console.error(`[usuarios] entrar falló: ${cause?.code ?? name ?? "desconocido"}`);
    return falla("No pudimos comprobar tus datos. Inténtalo de nuevo.");
  }
  olvida(cuenta);
  redirect("/panel");
}

export async function salir() {
  await auth().api.signOut({ headers: await headers() });
  redirect("/panel/entrar");
}

/** Alarga la sesión mientras se usa el panel. Devuelve si sigue abierta. */
export async function renovarSesion() {
  return Boolean(await auth().api.getSession({ headers: await headers() }));
}
