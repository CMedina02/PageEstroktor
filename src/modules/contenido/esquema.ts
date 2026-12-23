import { z } from "zod";
import { redirecciones } from "@/lib/redirecciones";

/* Los largos máximos cuidan que el texto quepa en el diseño. */
const texto = (campo: string, largo: number) =>
  z
    .string(`Escribe ${campo}.`)
    .trim()
    .min(1, `Escribe ${campo}.`)
    .max(largo, `Usa ${largo} caracteres o menos en ${campo}.`);
const imagen = z
  .string()
  .max(160)
  .regex(/^[\w-]+(\/[\w-]+)*\.(avif|jpg|png|webp)$/, "La foto no es válida. Súbela de nuevo.")
  .nullable()
  .default(null);
const alt = z.string().trim().max(160, "Describe la foto en 160 caracteres o menos.").default("");
const paso = z.object({
  titulo: texto("el título de la etapa", 40),
  texto: texto("el texto de la etapa", 160),
});

export const ICONOS_SERVICIO = ["nave", "techo", "camino", "cerca", "plano"] as const;

export const esquemaTextos = {
  portada: z.object({
    titulo: z
      .array(texto("cada línea del título", 30))
      .min(1, "Escribe el título.")
      .max(3, "Usa tres líneas o menos en el título."),
    texto: texto("el texto", 160),
    imagen,
    alt,
  }),
  proceso: z.object({
    rotulo: texto("el rótulo", 40),
    pasos: z.tuple([paso, paso, paso, paso]),
    imagen,
    alt,
  }),
  servicios: z
    .array(
      z.object({
        nombre: texto("el nombre del servicio", 50),
        texto: texto("la descripción del servicio", 120),
        icono: z.enum(ICONOS_SERVICIO),
        imagen,
      }),
    )
    .length(ICONOS_SERVICIO.length),
  contacto: z.object({
    telefono: texto("el teléfono", 20).regex(/^\+?[\d\s()-]{10,}$/, "Escribe un teléfono de 10 dígitos."),
    correo: z.email("Escribe un correo válido.").max(254),
  }),
  aviso: z.object({ cuerpo: texto("el aviso", 20_000) }),
};

export type Seccion = keyof typeof esquemaTextos;
export type Textos = { [S in Seccion]: z.infer<(typeof esquemaTextos)[S]> };

export const esquemaProyecto = z.object({
  nombre: texto("el nombre", 60),
  tipo: texto("el tipo de obra", 40),
  texto: texto("la descripción", 200),
  imagen,
  alt,
  publicado: z.boolean(),
});

export const esquemaArticulo = z.object({
  titulo: texto("el título", 140),
  resumen: texto("el resumen", 200),
  cuerpo: texto("el artículo", 30_000),
  imagen,
  alt,
  publicado: z.boolean(),
});

/* direcciones que ya usa el sitio o que tenía el anterior */
const RESERVADAS = new Set([
  "api",
  "aviso-de-privacidad",
  "blog-estructuras-metalicas",
  "clientes",
  "medios",
  "panel",
  ...redirecciones.map(({ source }) => source.split("/")[1]),
]);

/** Dirección a partir del título: minúsculas, sin acentos y con guiones. Null si no se puede usar. */
export function aSlug(titulo: string) {
  const slug = titulo
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const corto =
    slug.length > 80
      ? slug
          .slice(0, 81)
          .replace(/-[^-]*$/, "")
          .slice(0, 80)
      : slug;
  return corto && !RESERVADAS.has(corto) ? corto : null;
}

/** Contenido inicial que se carga desde los archivos. */
export const esquemaCarga = z.object({
  ...esquemaTextos,
  obras: z.array(esquemaProyecto.omit({ publicado: true })),
  articulos: z.array(
    esquemaArticulo.omit({ publicado: true }).extend({
      slug: z
        .string()
        .max(100)
        .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
      fecha: z.iso.date(),
    }),
  ),
});
export type Carga = z.infer<typeof esquemaCarga>;
