import type { Palabras } from "@/modules/ajustes/esquema";
import type { Bandeja } from "./bandejas";

/** Sin acentos, en minúsculas y con un solo espacio entre palabras. */
const simple = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/** Busca palabras completas, en singular o plural. Con * al final acepta cualquier terminación. */
function encuentra(texto: string, lista: string[]) {
  return lista.find((palabra) => {
    const patron = simple(palabra)
      .split(" ")
      .map((p) => `${p}(?:e?s)?`)
      .join(" ");
    return new RegExp(`(?:^| )${patron}${palabra.endsWith("*") ? "" : "(?: |$)"}`, "u").test(texto);
  });
}

type Entrada = { asunto: string; texto: string; automatico: boolean };

/** Decide la bandeja de un correo y explica por qué. */
export function clasifica(
  { asunto, texto, automatico }: Entrada,
  palabras: Palabras,
): { bandeja: Bandeja; motivo: string } {
  if (automatico) return { bandeja: "descartado", motivo: "Envío automático o masivo." };

  const contenido = simple(`${asunto} ${texto}`);
  const intencion = encuentra(contenido, palabras.intencion);
  const producto = encuentra(contenido, palabras.producto);
  const exclusion = encuentra(contenido, palabras.exclusion);
  const cita = (palabra: string) => `«${palabra.replace(/\*$/, "")}»`;

  if (intencion && producto) {
    const motivo = `Tiene intención (${cita(intencion)}) y producto (${cita(producto)})`;
    return exclusion
      ? { bandeja: "revisar", motivo: `${motivo}, pero también ${cita(exclusion)}.` }
      : { bandeja: "cotizacion", motivo: `${motivo}.` };
  }
  if (exclusion) return { bandeja: "descartado", motivo: `Palabra de exclusión: ${cita(exclusion)}.` };
  if (intencion) return { bandeja: "revisar", motivo: `Solo tiene intención: ${cita(intencion)}.` };
  if (producto) return { bandeja: "revisar", motivo: `Solo menciona un producto: ${cita(producto)}.` };
  return { bandeja: "revisar", motivo: "Es de una persona, sin coincidencias." };
}

const REMITENTE_AUTOMATICO =
  /^(no-?_?reply|do-?not-?reply|no-?responder|mailer-daemon|postmaster|bounces?|notificacion(es)?|notifications?|newsletter|boletin)\b/i;

/** Reconoce respuestas automáticas, listas y envíos masivos por el remitente y los encabezados. */
export const esAutomatico = (remitente: string, encabezados: string) =>
  REMITENTE_AUTOMATICO.test(remitente) ||
  /^(list-unsubscribe|list-id):/im.test(encabezados) ||
  /^precedence:\s*(bulk|list|junk)/im.test(encabezados) ||
  /^auto-submitted:\s*(?!no\b)\S/im.test(encabezados);
