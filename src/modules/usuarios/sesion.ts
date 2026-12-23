import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "./auth";

/** Usuario con sesión activa, o null. Se consulta la base una sola vez por petición. */
export const usuarioActual = cache(async () => {
  const sesion = await auth().api.getSession({ headers: await headers(), query: { disableRefresh: true } });
  return sesion?.user ?? null;
});

/** Va al inicio de cada página y acción del panel; no basta con ponerlo en el layout. */
export async function exigeUsuario() {
  return (await usuarioActual()) ?? redirect("/panel/entrar");
}
