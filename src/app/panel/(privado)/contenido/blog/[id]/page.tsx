import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { guardarArticulo } from "@/modules/contenido/acciones";
import { buscaArticulo } from "@/modules/contenido/servicio";
import { exigeUsuario } from "@/modules/usuarios/sesion";
import { CampoArticulo } from "@/ui/panel/campo-articulo";
import { CampoFoto } from "@/ui/panel/campo-foto";
import estilos from "@/ui/panel/contenido.module.css";
import { Editor } from "@/ui/panel/editor";
import panel from "@/ui/panel/panel.module.css";

export const metadata: Metadata = { title: "Editar artículo" };

type Props = PageProps<"/panel/contenido/blog/[id]">;

export default async function EditarArticulo({ params, searchParams }: Props) {
  await exigeUsuario();
  const { id } = await params;
  const a = id === "nuevo" ? null : await buscaArticulo(Number(id) || 0);
  if (a === undefined) notFound();
  const creado = "nuevo" in (await searchParams);

  return (
    <>
      <Link className={estilos.volver} href="/panel/contenido/blog">
        Volver al blog
      </Link>
      <header className={panel.cabecera}>
        <h1>{a ? "Editar artículo" : "Nuevo artículo"}</h1>
        {a && (
          <a className="boton" href={`/panel/contenido/blog/${a.id}/vista`} target="_blank">
            Vista previa
          </a>
        )}
      </header>
      <Editor key={id} accion={guardarArticulo} aviso={creado ? "Artículo creado." : undefined}>
        {a && <input type="hidden" name="id" value={a.id} />}
        <div>
          <label>
            Título
            <input name="titulo" required maxLength={140} defaultValue={a?.titulo} />
          </label>
          <small>
            {a
              ? `Dirección: /${a.slug}. No cambia aunque edites el título, para no romper enlaces.`
              : "Con este título se crea la dirección del artículo, que después no cambia."}
          </small>
        </div>
        <div>
          <label>
            Resumen
            <textarea name="resumen" rows={2} required maxLength={200} defaultValue={a?.resumen} />
          </label>
          <small>Aparece en la lista del blog y en Google.</small>
        </div>
        <CampoFoto etiqueta="Foto de portada" imagen={a?.imagen ?? null} alt={a?.alt ?? ""} />
        <CampoArticulo cuerpo={a?.cuerpo ?? ""} />
        <label className={estilos.casilla}>
          <input type="checkbox" name="publicado" defaultChecked={a?.publicado} />
          Mostrar en la página
        </label>
      </Editor>
    </>
  );
}
