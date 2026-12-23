import { readFile } from "node:fs/promises";
import { buscarMedio } from "@/lib/medios";

export async function GET(_: Request, { params }: { params: Promise<{ ruta: string[] }> }) {
  const medio = await buscarMedio((await params).ruta.join("/"));
  if (!medio) return new Response("No encontrado", { status: 404 });

  return new Response(await readFile(medio.archivo), {
    headers: { "Content-Type": medio.tipo, "Cache-Control": "public, max-age=86400" },
  });
}
