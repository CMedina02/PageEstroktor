import type { MetadataRoute } from "next";
import { origen } from "@/lib/sitio";
import { articulosPublicados } from "@/modules/contenido/servicio";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articulos = await articulosPublicados();
  return [
    { url: `${origen()}/` },
    { url: `${origen()}/blog-estructuras-metalicas` },
    ...articulos.map((a) => ({ url: `${origen()}/${a.slug}`, lastModified: a.actualizadoEn })),
    { url: `${origen()}/aviso-de-privacidad` },
  ];
}
