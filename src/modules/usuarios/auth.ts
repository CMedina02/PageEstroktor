import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/lib/db";
import * as schema from "./tablas";

export const LARGO_MINIMO = 12;

function crea() {
  return betterAuth({
    baseURL: process.env.APP_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(db(), { provider: "mysql", schema }),
    /* sin registro público: las cuentas se crean con `npm run usuario` */
    emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: LARGO_MINIMO },
    /* se cierra tras 2 horas sin usar el panel */
    session: { expiresIn: 2 * 60 * 60, updateAge: 5 * 60 },
    advanced: { cookiePrefix: "panel" },
    telemetry: { enabled: false },
    logger: { level: "error" },
    plugins: [nextCookies()],
  });
}

let instancia: ReturnType<typeof crea> | undefined;

/** No tiene rutas públicas a propósito: solo se usa desde el servidor, que aplica el límite de intentos. */
export const auth = () => (instancia ??= crea());
