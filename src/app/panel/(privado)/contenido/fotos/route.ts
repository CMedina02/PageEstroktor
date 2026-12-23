import { registraError } from "@/lib/resultado";
import { guardaFoto, PESO_MAXIMO } from "@/modules/contenido/fotos";
import { usuarioActual } from "@/modules/usuarios/sesion";

const error = (mensaje: string, status: number) => Response.json({ error: mensaje }, { status });

/** Recibe una foto del panel y devuelve su ruta. */
export async function POST(peticion: Request) {
  if (!(await usuarioActual())) return error("Tu sesión terminó. Vuelve a entrar.", 401);
  /* un formulario de otro sitio no puede subir fotos en nombre del usuario */
  if (peticion.headers.get("sec-fetch-site") !== "same-origin") return error("No permitido.", 403);

  const peso = Number(peticion.headers.get("content-length"));
  if (!peso || peso > PESO_MAXIMO) return error("La foto pesa más de 12 MB. Usa una más ligera.", 413);

  try {
    const ruta = await guardaFoto(await peticion.bytes());
    return ruta ? Response.json({ ruta }) : error("Ese archivo no es una foto JPG, PNG, WebP o AVIF.", 415);
  } catch (causa) {
    registraError("contenido: subir foto", causa);
    return error("No se pudo guardar la foto. Inténtalo de nuevo.", 500);
  }
}
