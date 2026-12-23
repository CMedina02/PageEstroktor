import { z } from "zod";

const palabra = z
  .string()
  .trim()
  .min(2, "Cada palabra debe tener al menos 2 letras.")
  .max(60, "Usa 60 caracteres o menos en cada palabra.")
  .regex(/^[\p{L}\p{N}][\p{L}\p{N} ]*\*?$/u, "Usa solo letras y números; el * va al final.");
const lista = z.array(palabra).max(100, "Usa 100 palabras o menos en cada grupo.");

export const esquemaAjustes = {
  /** Palabras que clasifican el correo. */
  palabras: z.object({
    intencion: lista.min(1, "Escribe al menos una palabra de intención."),
    producto: lista.min(1, "Escribe al menos una palabra de producto."),
    exclusion: lista,
  }),
  /** Número que recibe los mensajes, con clave de país; vacío no abre WhatsApp. */
  whatsapp: z.object({
    numero: z
      .string()
      .transform((v) => v.replace(/\D/g, ""))
      .transform((v) => (v.length === 10 ? `52${v}` : v))
      .pipe(z.string().regex(/^(\d{11,15})?$/, "Escribe un número de 10 dígitos.")),
  }),
  /** Estado de la última lectura del buzón. */
  lectura: z.object({
    /** Identidad del buzón y último mensaje leído; sirven para continuar donde se quedó. */
    buzon: z.string(),
    ultimo: z.number(),
    fecha: z.iso.datetime(),
    falla: z.enum(["acceso", "conexion"]).nullable(),
  }),
  /** Estado de la última consulta a Ads Manager. */
  anuncios: z.object({
    moneda: z.string().nullable(),
    /** Última consulta que sí funcionó. */
    fecha: z.iso.datetime().nullable(),
    falla: z.enum(["acceso", "conexion"]).nullable(),
  }),
};

export type Ajustes = { [A in keyof typeof esquemaAjustes]: z.infer<(typeof esquemaAjustes)[A]> };
export type Palabras = Ajustes["palabras"];

export const INICIALES = {
  palabras: {
    intencion: [
      "cotiz*",
      "cotice",
      "presupuesto",
      "precio",
      "costo",
      "licitación",
      "propuesta económica",
      "quote",
      "quotation",
      "RFQ",
      "estimate",
      "bid",
    ],
    producto: [
      "estructura metálica",
      "estructura de acero",
      "nave industrial",
      "bodega",
      "arcotecho",
      "cubierta",
      "domo",
      "puente",
      "parapeto",
      "ingeniería estructural",
      "plano estructural",
      "montaje",
    ],
    exclusion: [
      "factura",
      "CFDI",
      "estado de cuenta",
      "currículum",
      "vacante",
      "solicitud de empleo",
      "boletín",
      "somos proveedores",
      "le ofrecemos",
    ],
  },
  whatsapp: { numero: "" },
  lectura: null,
  anuncios: null,
} satisfies { [A in keyof Ajustes]: Ajustes[A] | null };
