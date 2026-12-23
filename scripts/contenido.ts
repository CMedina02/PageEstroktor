/* Carga el contenido inicial desde CONTENIDO_DIR (inicio.json y blog.json): npm run contenido */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { EJEMPLO } from "@/modules/contenido/ejemplo";
import { esquemaCarga } from "@/modules/contenido/esquema";
import { cargaContenido } from "@/modules/contenido/servicio";

if (existsSync(".env")) process.loadEnvFile(".env");

const lee = (nombre: string) => {
  const archivo = path.resolve(process.env.CONTENIDO_DIR || ".", nombre);
  return process.env.CONTENIDO_DIR && existsSync(archivo) ? JSON.parse(readFileSync(archivo, "utf8")) : null;
};
const inicio = lee("inicio.json");
const contenido = inicio ? { aviso: EJEMPLO.aviso, ...inicio, articulos: lee("blog.json") ?? [] } : EJEMPLO;

const cargado = await cargaContenido(esquemaCarga.parse(contenido));
console.log(
  cargado
    ? `Contenido ${inicio ? "real" : "de ejemplo"} cargado.`
    : "Ya hay contenido: no se cambió nada. Edítalo desde el panel.",
);
process.exit(0);
