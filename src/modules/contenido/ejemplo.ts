import type { Inicio } from "./inicio";

/** Contenido inventado: se usa cuando no existe la carpeta con el contenido real. */
export const EJEMPLO: Inicio = {
  portada: {
    titulo: ["Título de ejemplo", "para la portada"],
    texto: "Texto de ejemplo. El contenido real se carga fuera del repositorio.",
    imagen: null,
    alt: "",
  },
  proceso: {
    rotulo: "Rótulo de ejemplo",
    pasos: [
      { titulo: "Primera etapa", texto: "Descripción de ejemplo." },
      { titulo: "Segunda etapa", texto: "Descripción de ejemplo." },
      { titulo: "Tercera etapa", texto: "Descripción de ejemplo." },
      { titulo: "Cuarta etapa", texto: "Descripción de ejemplo." },
    ],
    imagen: null,
    alt: "",
  },
  servicios: (["nave", "techo", "camino", "cerca", "plano"] as const).map((icono, i) => ({
    nombre: `Servicio ${i + 1}`,
    texto: "Descripción de ejemplo.",
    icono,
    imagen: null,
  })),
  obras: [1, 2, 3, 4].map((n) => ({
    nombre: `Obra ${n}`,
    tipo: "Tipo de obra",
    texto: "Descripción de ejemplo.",
    imagen: null,
  })),
};
