"use server";

import { headers } from "next/headers";
import type { z } from "zod";
import { permite } from "@/lib/limite";
import { esquemaCotizacion, esquemaPagina, esquemaVisita, esquemaWhatsapp } from "./esquema";
import { cuentaClicWhatsapp, guardaContacto } from "./servicio";

export type Resultado = {
  ok: boolean;
  mensaje: string;
  /** Campo que hay que corregir. */
  campo?: string;
  /** Dirección a la que continúa la persona. */
  destino?: string;
};

const DIEZ_MINUTOS = 10 * 60_000;
const FALLA: Resultado = {
  ok: false,
  mensaje: "No pudimos guardar tus datos. Inténtalo de nuevo o llámanos por teléfono.",
};

/* La IP solo se usa en memoria para el límite; nunca se guarda. */
async function hayCupo(accion: string, porPersona: number, total: number) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "desconocida";
  return permite(`${accion}:${ip}`, porPersona, DIEZ_MINUTOS) && permite(accion, total, DIEZ_MINUTOS);
}

function leeVisita(formulario: FormData) {
  try {
    return esquemaVisita.parse(JSON.parse(String(formulario.get("visita"))));
  } catch {
    return null;
  }
}

/* El error de la consulta incluye los datos de la persona: solo se registra su código. */
function registraError(accion: string, error: unknown) {
  const causa = (error as { cause?: { code?: string } })?.cause;
  console.error(`[contactos] ${accion} falló: ${causa?.code ?? (error as Error)?.name ?? "desconocido"}`);
}

async function recibe<E extends z.ZodType>(
  formulario: FormData,
  esquema: E,
  exito: Resultado,
  guarda: (datos: z.output<E>, visita: ReturnType<typeof leeVisita>) => Promise<void>,
): Promise<Resultado> {
  /* campo trampa: una persona no lo ve; al robot se le responde como si todo estuviera bien */
  if (formulario.get("referencia_interna")) return { ok: true, mensaje: exito.mensaje };

  const lectura = esquema.safeParse(Object.fromEntries(formulario));
  if (!lectura.success) {
    const [error] = lectura.error.issues;
    return { ok: false, mensaje: error.message, campo: String(error.path[0]) };
  }
  if (!(await hayCupo("contacto", 5, 100))) {
    return {
      ok: false,
      mensaje: "Recibimos varios envíos seguidos. Espera unos minutos o llámanos por teléfono.",
    };
  }
  try {
    await guarda(lectura.data, leeVisita(formulario));
    return exito;
  } catch (error) {
    registraError("guardar", error);
    return FALLA;
  }
}

export async function pedirCotizacion(_: Resultado | null, formulario: FormData): Promise<Resultado> {
  return recibe(
    formulario,
    esquemaCotizacion,
    { ok: true, mensaje: "Recibimos tu solicitud. Te contactaremos por teléfono." },
    (datos, visita) => guardaContacto({ canal: "formulario", ...datos }, visita),
  );
}

export async function continuarWhatsapp(_: Resultado | null, formulario: FormData): Promise<Resultado> {
  const numero = process.env.WHATSAPP_NUMERO?.replace(/\D/g, "");
  const resultado = await recibe(
    formulario,
    esquemaWhatsapp,
    {
      ok: true,
      mensaje: numero ? "Abriendo WhatsApp…" : "Guardamos tus datos. Te escribiremos por WhatsApp.",
    },
    (datos, visita) => guardaContacto({ canal: "whatsapp", ...datos }, visita),
  );
  if (!resultado.ok || !numero) return resultado;
  const texto = encodeURIComponent("Hola, quiero información para un proyecto.");
  return { ...resultado, destino: `https://wa.me/${numero}?text=${texto}` };
}

export async function contarClicWhatsapp(pagina: unknown, visita: unknown) {
  if (!(await hayCupo("clic", 30, 1000))) return;
  try {
    await cuentaClicWhatsapp(esquemaPagina.parse(pagina), esquemaVisita.parse(visita));
  } catch (error) {
    registraError("contar clic", error);
  }
}
