"use server";

import type { z } from "zod";
import { ipVisitante } from "@/lib/ip";
import { permite } from "@/lib/limite";
import { registraError, type Resultado } from "@/lib/resultado";
import { leeAjuste } from "@/modules/ajustes/servicio";
import { esquemaCotizacion, esquemaPagina, esquemaVisita, esquemaWhatsapp } from "./esquema";
import { cuentaClicWhatsapp, guardaContacto } from "./servicio";

const DIEZ_MINUTOS = 10 * 60_000;
const FALLA: Resultado = {
  ok: false,
  mensaje: "No pudimos guardar tus datos. Inténtalo de nuevo o llámanos por teléfono.",
};

/* La IP solo se usa en memoria para el límite; nunca se guarda. */
async function hayCupo(accion: string, porPersona: number, total: number) {
  const ip = await ipVisitante();
  return permite(`${accion}:${ip}`, porPersona, DIEZ_MINUTOS) && permite(accion, total, DIEZ_MINUTOS);
}

function leeVisita(formulario: FormData) {
  try {
    return esquemaVisita.parse(JSON.parse(String(formulario.get("visita"))));
  } catch {
    return null;
  }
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
    registraError("contactos: guardar", error);
    return FALLA;
  }
}

export async function pedirCotizacion(_: Resultado | null, formulario: FormData): Promise<Resultado> {
  return recibe(
    formulario,
    esquemaCotizacion,
    { ok: true, mensaje: "Recibimos tu solicitud. Te contactaremos por teléfono." },
    async (datos, visita) => {
      await guardaContacto({ canal: "formulario", ...datos }, visita);
    },
  );
}

export async function continuarWhatsapp(_: Resultado | null, formulario: FormData): Promise<Resultado> {
  /* si el ajuste no se puede leer, los datos se guardan igual */
  const numero = await leeAjuste("whatsapp").then(
    (a) => a.numero,
    () => "",
  );
  const resultado = await recibe(
    formulario,
    esquemaWhatsapp,
    {
      ok: true,
      mensaje: numero ? "Abriendo WhatsApp…" : "Guardamos tus datos. Te escribiremos por WhatsApp.",
    },
    async (datos, visita) => {
      await guardaContacto({ canal: "whatsapp", ...datos }, visita);
    },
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
    registraError("contactos: contar clic", error);
  }
}
