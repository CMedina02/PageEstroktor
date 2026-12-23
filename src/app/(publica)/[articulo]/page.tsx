import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { articuloPublicado } from "@/modules/contenido/servicio";
import { VistaArticulo } from "@/ui/blog/articulo";
import estilos from "@/ui/blog/blog.module.css";
import pagina from "../page.module.css";

/* Los artículos viven en la raíz para conservar las direcciones del sitio anterior. */
type Props = PageProps<"/[articulo]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const articulo = await articuloPublicado((await params).articulo);
  return articulo
    ? { title: articulo.titulo, description: articulo.resumen }
    : { title: "Página no encontrada" };
}

export default async function PaginaArticulo({ params }: Props) {
  const articulo = await articuloPublicado((await params).articulo);
  if (!articulo) notFound();
  return (
    <div className={`${pagina.malla} ${pagina.interior}`}>
      <section>
        <p className={estilos.volver}>
          <Link href="/blog-estructuras-metalicas">Todos los artículos</Link>
        </p>
        <VistaArticulo articulo={articulo} />
      </section>
    </div>
  );
}
