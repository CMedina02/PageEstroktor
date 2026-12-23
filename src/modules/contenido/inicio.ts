import { readFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { buscarMedio } from "@/lib/medios";
import { EJEMPLO } from "./ejemplo";

const texto = z.string().trim().min(1);
/* una imagen que no existe se trata como "sin imagen" */
const imagen = z
  .string()
  .nullable()
  .default(null)
  .transform(async (ruta) => (ruta && (await buscarMedio(ruta)) ? ruta : null));
const paso = z.object({ titulo: texto, texto });

const esquema = z.object({
  portada: z.object({ titulo: z.array(texto).min(1).max(3), texto, imagen, alt: z.string() }),
  proceso: z.object({ rotulo: texto, pasos: z.tuple([paso, paso, paso, paso]), imagen, alt: z.string() }),
  servicios: z.array(
    z.object({
      nombre: texto,
      texto,
      icono: z.enum(["nave", "techo", "camino", "cerca", "plano"]),
      imagen,
    }),
  ),
  obras: z.array(z.object({ nombre: texto, tipo: texto, texto, imagen })),
});

export type Inicio = z.infer<typeof esquema>;

/** Lee inicio.json de CONTENIDO_DIR. Si no existe usa el ejemplo; si está mal escrito, falla con el motivo. */
export async function leerInicio(): Promise<Inicio> {
  const carpeta = process.env.CONTENIDO_DIR;
  if (!carpeta) return EJEMPLO;

  let json: string;
  try {
    json = await readFile(path.resolve(/* turbopackIgnore: true */ carpeta, "inicio.json"), "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return EJEMPLO;
    throw error;
  }
  return esquema.parseAsync(JSON.parse(json));
}
