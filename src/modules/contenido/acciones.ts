"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { codigoError, registraError, type Resultado } from "@/lib/resultado";
import { exigeUsuario } from "@/modules/usuarios/sesion";
import { aSlug, esquemaArticulo, esquemaProyecto, esquemaTextos, type Seccion } from "./esquema";
import {
  actualizaArticulo,
  creaArticulo,
  guardaProyecto,
  guardaTexto,
  mueveProyecto,
  publicaProyecto,
} from "./servicio";

const numero = z.coerce.number().int().positive();
const GUARDADO: Resultado = { ok: true, mensaje: "Guardado. Ya se ve en la página." };
const BORRADOR: Resultado = { ok: true, mensaje: "Guardado. No se ve en la página." };

const refresca = () => revalidatePath("/panel/contenido", "layout");

/** Revisa los datos y los guarda; si algo falla, explica qué corregir sin perder lo escrito. */
async function guarda<E extends z.ZodType>(
  esquema: E,
  valores: unknown,
  escribe: (datos: z.output<E>) => Promise<Resultado>,
): Promise<Resultado> {
  const lectura = esquema.safeParse(valores);
  if (!lectura.success) {
    const [{ message, path }] = lectura.error.issues;
    return {
      ok: false,
      mensaje: message,
      campo: path.findLast((p) => typeof p === "string"),
      indice: path.find((p) => typeof p === "number"),
    };
  }
  try {
    const resultado = await escribe(lectura.data);
    refresca();
    return resultado;
  } catch (error) {
    registraError("contenido: guardar", error);
    return { ok: false, mensaje: "No se pudo guardar. Inténtalo de nuevo." };
  }
}

const foto = (f: FormData) => ({ imagen: f.get("imagen") || null, alt: f.get("alt") });

export async function guardarProyecto(_: Resultado | null, f: FormData): Promise<Resultado> {
  await exigeUsuario();
  const id = f.get("id") ? numero.parse(f.get("id")) : null;
  let nuevo = 0;
  const resultado = await guarda(
    esquemaProyecto,
    { ...Object.fromEntries(f), ...foto(f), publicado: f.has("publicado") },
    async (datos) => {
      nuevo = await guardaProyecto(id, datos);
      return datos.publicado ? GUARDADO : BORRADOR;
    },
  );
  if (resultado.ok && !id) redirect(`/panel/contenido/proyectos/${nuevo}?nuevo`);
  return resultado;
}

export async function moverProyecto(id: number, pasos: 1 | -1) {
  await exigeUsuario();
  await mueveProyecto(numero.parse(id), pasos === 1 ? 1 : -1);
  refresca();
}

export async function publicarProyecto(id: number, publicado: boolean) {
  await exigeUsuario();
  await publicaProyecto(numero.parse(id), publicado === true);
  refresca();
}

export async function guardarArticulo(_: Resultado | null, f: FormData): Promise<Resultado> {
  await exigeUsuario();
  const id = f.get("id") ? numero.parse(f.get("id")) : null;
  let nuevo = 0;
  const resultado = await guarda(
    esquemaArticulo,
    { ...Object.fromEntries(f), ...foto(f), publicado: f.has("publicado") },
    async (datos) => {
      if (id) {
        await actualizaArticulo(id, datos);
        return datos.publicado ? GUARDADO : BORRADOR;
      }
      const repetida = {
        ok: false,
        mensaje: "Esa dirección ya está en uso. Cambia el título.",
        campo: "titulo",
      };
      const slug = aSlug(datos.titulo);
      if (!slug) return repetida;
      try {
        nuevo = await creaArticulo(slug, datos);
      } catch (error) {
        if (codigoError(error) === "ER_DUP_ENTRY") return repetida;
        throw error;
      }
      return GUARDADO;
    },
  );
  if (resultado.ok && !id) redirect(`/panel/contenido/blog/${nuevo}?nuevo`);
  return resultado;
}

export async function publicarArticulo(id: number, publicado: boolean) {
  await exigeUsuario();
  await actualizaArticulo(numero.parse(id), { publicado: publicado === true });
  refresca();
}

/* Los campos repetidos llegan en orden: el primero de cada nombre es de la primera etapa o servicio. */
const LECTORES: Record<Seccion, (f: FormData) => unknown> = {
  portada: (f) => ({
    ...foto(f),
    titulo: String(f.get("titulo"))
      .split("\n")
      .filter((linea) => linea.trim()),
    texto: f.get("texto"),
  }),
  proceso: (f) => {
    const textos = f.getAll("texto");
    return {
      ...foto(f),
      rotulo: f.get("rotulo"),
      pasos: f.getAll("titulo").map((titulo, i) => ({ titulo, texto: textos[i] })),
    };
  },
  servicios: (f) => {
    const [textos, iconos, imagenes] = ["texto", "icono", "imagen"].map((campo) => f.getAll(campo));
    return f.getAll("nombre").map((nombre, i) => ({
      nombre,
      texto: textos[i],
      icono: iconos[i],
      imagen: imagenes[i] || null,
    }));
  },
  contacto: (f) => Object.fromEntries(f),
  aviso: (f) => Object.fromEntries(f),
};

export async function guardarTexto(_: Resultado | null, f: FormData): Promise<Resultado> {
  await exigeUsuario();
  const seccion = z.enum(["portada", "proceso", "servicios", "contacto", "aviso"]).parse(f.get("seccion"));
  return guarda<z.ZodType>(esquemaTextos[seccion], LECTORES[seccion](f), async (datos) => {
    await guardaTexto(seccion, datos);
    return GUARDADO;
  });
}
