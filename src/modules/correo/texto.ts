const ENTIDADES: Record<string, string> = {
  aacute: "á",
  amp: "&",
  apos: "'",
  eacute: "é",
  gt: ">",
  iacute: "í",
  lt: "<",
  nbsp: " ",
  ntilde: "ñ",
  oacute: "ó",
  quot: '"',
  uacute: "ú",
  uuml: "ü",
};

function entidad(original: string, nombre: string) {
  if (!nombre.startsWith("#")) return ENTIDADES[nombre.toLowerCase()] ?? original;
  const codigo = /^#x/i.test(nombre) ? parseInt(nombre.slice(2), 16) : parseInt(nombre.slice(1), 10);
  return codigo > 0 && codigo <= 0x10ffff ? String.fromCodePoint(codigo) : "";
}

/** Convierte el HTML de un correo en texto; el HTML nunca se muestra ni se guarda. */
export const htmlATexto = (html: string) =>
  html
    .replace(/<!--[\s\S]*?(-->|$)/g, "")
    .replace(/<(style|script|head|title)\b[^<>]*>[\s\S]*?(<\/\1\s*>|$)/gi, "")
    .replace(/\s+/g, " ")
    .replace(/<(br|\/p|\/div|\/tr|\/li|\/h\d)\b[^<>]*>/gi, "\n")
    .replace(/<[^<>]*>/g, "")
    .replace(/&(#x?[\da-f]{1,6}|[a-z]{2,8});/gi, entidad);

const CITA = [
  /^[ \t]*-{2,}[ \t]*(mensaje original|original message)/im,
  /^[ \t]*(el|on) [^\n]{5,200}\n?[^\n]{0,200}(escribió|wrote):/im,
  /^[ \t]*\*?(de|from):[^\n]*\n[ \t]*\*?(enviado|sent|fecha|date|para|to)\b/im,
  /^[ \t]*>/m,
];
const REENVIO = /^\s*(fwd?|rv|reenv\w*)\s*:/i;

/** Quita la conversación anterior de una respuesta; en un reenvío se conserva porque ahí está el mensaje. */
export function limpiaTexto(texto: string, asunto: string) {
  const limpio = texto
    .replace(/\r/g, "")
    .replace(/[\u200b-\u200f\u2060\ufeff\0]/g, "")
    .replace(/[ \t\u00a0]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (REENVIO.test(asunto)) return limpio;
  const cortes = CITA.map((c) => limpio.search(c)).filter((i) => i >= 0);
  return limpio.slice(0, Math.min(limpio.length, ...cortes)).trim();
}
