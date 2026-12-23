import type { Visita } from "./origen";

/* Se lee una vez, al abrir el sitio, y vive en memoria: sin cookies ni almacenamiento.
   Solo se envía junto con un formulario o al contar un clic. */
function lee(): Visita | null {
  if (typeof window === "undefined") return null;
  const consulta = new URLSearchParams(location.search);
  const parametro = (nombre: string) => consulta.get(nombre)?.slice(0, 120) || undefined;
  let procedencia: string | undefined;
  try {
    procedencia = new URL(document.referrer).hostname.slice(0, 120);
  } catch {
    procedencia = undefined;
  }
  const visita: Visita = {
    procedencia,
    fuente: parametro("utm_source"),
    medio: parametro("utm_medium"),
    campana: parametro("utm_campaign"),
    anuncioGoogle: consulta.has("gclid") || undefined,
  };
  /* venía de otra página del propio sitio: el origen real ya se perdió */
  if (procedencia === location.hostname && !visita.fuente && !visita.anuncioGoogle) return null;
  return visita;
}

export const visita = lee();
