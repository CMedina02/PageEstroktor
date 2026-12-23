import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buscaArticulo } from "@/modules/contenido/servicio";
import { exigeUsuario } from "@/modules/usuarios/sesion";
import { VistaArticulo } from "@/ui/blog/articulo";
import estilos from "@/ui/panel/contenido.module.css";

export const metadata: Metadata = { title: "Vista previa" };

export default async function VistaPrevia({ params }: PageProps<"/panel/contenido/blog/[id]/vista">) {
  await exigeUsuario();
  const articulo = await buscaArticulo(Number((await params).id) || 0);
  if (!articulo) notFound();
  return (
    <>
      <Link className={estilos.volver} href={`/panel/contenido/blog/${articulo.id}`}>
        Volver a editar
      </Link>
      <div className={estilos.vista}>
        <VistaArticulo articulo={articulo} />
      </div>
    </>
  );
}
