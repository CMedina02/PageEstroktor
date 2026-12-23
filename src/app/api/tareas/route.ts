import { createHash, timingSafeEqual } from "node:crypto";
import { borraVencidos } from "@/modules/contactos/consultas";

const huella = (texto: string) => createHash("sha256").update(texto).digest();

/** Tareas periódicas. La llama el cron del servidor con `Authorization: Bearer <TAREAS_CLAVE>`. */
export async function POST(peticion: Request) {
  const clave = process.env.TAREAS_CLAVE;
  const recibida = peticion.headers.get("authorization") ?? "";
  if (!clave || !timingSafeEqual(huella(recibida), huella(`Bearer ${clave}`))) {
    return new Response("No autorizado", { status: 401 });
  }
  try {
    return Response.json({ contactosBorrados: await borraVencidos() });
  } catch (error) {
    const { cause } = error as { cause?: { code?: string } };
    console.error(`[tareas] borrar vencidos falló: ${cause?.code ?? "desconocido"}`);
    return Response.json({ error: "No se completó" }, { status: 500 });
  }
}
