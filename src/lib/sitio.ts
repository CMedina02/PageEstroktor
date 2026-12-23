import type { Metadata } from "next";

const DOMINIO = "https://estroktor.com";

/** Dirección de esta instalación, sin diagonal al final. */
export const origen = () => new URL(process.env.APP_URL || "http://127.0.0.1:3000").origin;

/** Solo el dominio definitivo aparece en buscadores; las copias de prueba no. */
export const indexable = () => origen() === DOMINIO;

type Pagina = {
  titulo: string;
  descripcion: string;
  ruta: string;
  /** Ruta dentro de la carpeta de contenido. */
  imagen?: string | null;
  tipo?: "website" | "article";
};

/** Título, descripción, dirección oficial y vista previa al compartir. */
export function metadatos({ titulo, descripcion, ruta, imagen, tipo = "website" }: Pagina): Metadata {
  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: ruta },
    openGraph: {
      title: titulo,
      description: descripcion,
      url: ruta,
      type: tipo,
      siteName: "Estroktor",
      locale: "es_MX",
      images: `/medios/${imagen ?? "marca/compartir.png"}`,
    },
  };
}
