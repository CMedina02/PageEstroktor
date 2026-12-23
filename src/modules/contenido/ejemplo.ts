import { AVISO } from "./aviso";
import { ICONOS_SERVICIO, type Carga } from "./esquema";

const texto = "Descripción de ejemplo.";
const sinFoto = { imagen: null, alt: "" };

/** Contenido inventado: se usa mientras no se cargue el real. */
export const EJEMPLO: Carga = {
  portada: {
    titulo: ["Título de ejemplo", "para la portada"],
    texto: "Texto de ejemplo. El contenido real se carga fuera del repositorio.",
    ...sinFoto,
  },
  proceso: {
    rotulo: "Rótulo de ejemplo",
    pasos: [
      { titulo: "Primera etapa", texto },
      { titulo: "Segunda etapa", texto },
      { titulo: "Tercera etapa", texto },
      { titulo: "Cuarta etapa", texto },
    ],
    ...sinFoto,
  },
  servicios: ICONOS_SERVICIO.map((icono, i) => ({ nombre: `Servicio ${i + 1}`, texto, icono, imagen: null })),
  contacto: { telefono: "000 000 0000", correo: "contacto@example.com" },
  aviso: { cuerpo: AVISO },
  obras: [1, 2, 3, 4].map((n) => ({ nombre: `Obra ${n}`, tipo: "Tipo de obra", texto, ...sinFoto })),
  articulos: [1, 2, 3, 4].map((n) => ({
    slug: `articulo-de-ejemplo-${n}`,
    titulo: `Artículo de ejemplo ${n}`,
    resumen: "Resumen de ejemplo.",
    cuerpo:
      "Primer párrafo con **negrita**.\n\n> Una cita.\n\n## Subtítulo\n\n- Un punto\n- Otro punto\n\n### Pregunta de ejemplo\n\nRespuesta.",
    fecha: `2026-01-0${n}`,
    ...sinFoto,
  })),
};
