import { randomUUID } from "node:crypto";
import { mkdir, readdir, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { db } from "@/lib/db";
import { articulos, proyectos, textos } from "./tablas";

export const PESO_MAXIMO = 12 * 1024 * 1024;
const FORMATOS = ["jpeg", "png", "webp", "heif"];
const UN_DIA = 24 * 60 * 60_000;

function carpetaFotos() {
  const carpeta = process.env.CONTENIDO_DIR;
  if (!carpeta) throw new Error("Falta CONTENIDO_DIR");
  return path.resolve(/* turbopackIgnore: true */ carpeta, "fotos");
}

/**
 * Vuelve a generar la foto en WebP, con 2000 px como máximo y nombre propio.
 * Así se descartan la ubicación y demás datos ocultos, y lo que no sea imagen. Null si no se puede leer.
 */
export async function guardaFoto(archivo: Uint8Array) {
  let foto: Buffer;
  try {
    const entrada = sharp(archivo, { limitInputPixels: 60_000_000 });
    if (!FORMATOS.includes((await entrada.metadata()).format ?? "")) return null;
    foto = await entrada
      .rotate()
      .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();
  } catch {
    return null;
  }
  const carpeta = carpetaFotos();
  const nombre = `${randomUUID()}.webp`;
  await mkdir(carpeta, { recursive: true });
  await writeFile(path.join(carpeta, nombre), foto, { flag: "wx" });
  return `fotos/${nombre}`;
}

/** Borra las fotos subidas hace más de un día que ya nadie usa. Devuelve cuántas borró. */
export async function limpiaFotos(ahora = Date.now()) {
  const carpeta = carpetaFotos();
  const nombres = await readdir(carpeta).catch(() => [] as string[]);
  if (!nombres.length) return 0;

  const usadas = JSON.stringify([
    await db().select({ imagen: proyectos.imagen }).from(proyectos),
    await db().select({ imagen: articulos.imagen }).from(articulos),
    await db().select({ valor: textos.valor }).from(textos),
  ]);
  let borradas = 0;
  for (const nombre of nombres) {
    const archivo = path.join(carpeta, nombre);
    if (usadas.includes(nombre) || ahora - (await stat(archivo)).mtimeMs < UN_DIA) continue;
    await unlink(archivo);
    borradas++;
  }
  return borradas;
}
