import { stat } from "node:fs/promises";
import path from "node:path";

/* Las imágenes reales viven fuera del repositorio, en la carpeta CONTENIDO_DIR. */
const TIPOS: Record<string, string> = {
  ".avif": "image/avif",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

/** Ubica una imagen dentro de CONTENIDO_DIR; null si no existe, no es imagen o queda fuera de la carpeta. */
export async function buscarMedio(ruta: string) {
  const carpeta = process.env.CONTENIDO_DIR;
  const tipo = TIPOS[path.extname(ruta).toLowerCase()];
  if (!carpeta || !tipo || ruta.includes("\0")) return null;

  const raiz = path.resolve(/* turbopackIgnore: true */ carpeta);
  const archivo = path.resolve(raiz, ruta);
  if (!archivo.startsWith(raiz + path.sep)) return null;

  const datos = await stat(archivo).catch(() => null);
  return datos?.isFile() ? { archivo, tipo } : null;
}
