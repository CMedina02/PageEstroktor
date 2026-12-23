import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { metadatos, origen } from "@/lib/sitio";
import { articuloPublicado } from "@/modules/contenido/servicio";
import { VistaArticulo } from "@/ui/blog/articulo";
import estilos from "@/ui/blog/blog.module.css";
import { DatosEstructurados } from "@/ui/datos-estructurados";
import pagina from "../page.module.css";

/* Los artículos viven en la raíz para conservar las direcciones del sitio anterior. */
type Props = PageProps<"/[articulo]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const articulo = await articuloPublicado((await params).articulo);
  if (!articulo) return { title: "Página no encontrada" };
  return metadatos({
    titulo: articulo.titulo,
    descripcion: articulo.resumen,
    ruta: `/${articulo.slug}`,
    imagen: articulo.imagen,
    tipo: "article",
  });
}

export default async function PaginaArticulo({ params }: Props) {
  const articulo = await articuloPublicado((await params).articulo);
  if (!articulo) notFound();
  const empresa = { "@type": "Organization", name: "Estroktor", url: origen() };
  return (
    <div className={`${pagina.malla} ${pagina.interior}`}>
      <DatosEstructurados
        datos={{
          "@type": "BlogPosting",
          headline: articulo.titulo,
          description: articulo.resumen,
          url: `${origen()}/${articulo.slug}`,
          image: articulo.imagen ? `${origen()}/medios/${articulo.imagen}` : undefined,
          datePublished: articulo.publicadoEn,
          dateModified: articulo.actualizadoEn,
          author: empresa,
          publisher: empresa,
        }}
      />
      <section>
        <p className={estilos.volver}>
          <Link href="/blog-estructuras-metalicas">Todos los artículos</Link>
        </p>
        <VistaArticulo articulo={articulo} />
      </section>
    </div>
  );
}
