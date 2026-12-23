import { createHash, timingSafeEqual } from "node:crypto";
import { registraError } from "@/lib/resultado";
import { actualizaAnuncios } from "@/modules/anuncios/servicio";
import { borraVencidos, CONSERVACION } from "@/modules/contactos/consultas";
import { limpiaFotos } from "@/modules/contenido/fotos";
import { borraCorreosVencidos, revisaBuzon } from "@/modules/correo/servicio";

const huella = (texto: string) => createHash("sha256").update(texto).digest();

/* cada tarea corre aunque otra falle */
const TAREAS = {
  correosNuevos: revisaBuzon,
  cifrasDeAnuncios: actualizaAnuncios,
  contactosBorrados: () => borraVencidos(),
  correosBorrados: () => borraCorreosVencidos(CONSERVACION),
  fotosBorradas: () => limpiaFotos(),
};

/** Tareas periódicas. La llama el cron del servidor con `Authorization: Bearer <TAREAS_CLAVE>`. */
export async function POST(peticion: Request) {
  const clave = process.env.TAREAS_CLAVE;
  const recibida = peticion.headers.get("authorization") ?? "";
  if (!clave || !timingSafeEqual(huella(recibida), huella(`Bearer ${clave}`))) {
    return new Response("No autorizado", { status: 401 });
  }
  const resultado: Record<string, number | string | null> = {};
  let status = 200;
  for (const [nombre, tarea] of Object.entries(TAREAS)) {
    try {
      resultado[nombre] = await tarea();
    } catch (error) {
      registraError(`tareas: ${nombre}`, error);
      resultado[nombre] = "falló";
      status = 500;
    }
  }
  return Response.json(resultado, { status });
}
