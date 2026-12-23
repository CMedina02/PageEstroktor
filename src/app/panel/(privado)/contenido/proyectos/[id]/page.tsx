import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { guardarProyecto } from "@/modules/contenido/acciones";
import { buscaProyecto } from "@/modules/contenido/servicio";
import { exigeUsuario } from "@/modules/usuarios/sesion";
import { CampoFoto } from "@/ui/panel/campo-foto";
import estilos from "@/ui/panel/contenido.module.css";
import { Editor } from "@/ui/panel/editor";
import panel from "@/ui/panel/panel.module.css";

export const metadata: Metadata = { title: "Editar proyecto" };

type Props = PageProps<"/panel/contenido/proyectos/[id]">;

export default async function EditarProyecto({ params, searchParams }: Props) {
  await exigeUsuario();
  const { id } = await params;
  const p = id === "nuevo" ? null : await buscaProyecto(Number(id) || 0);
  if (p === undefined) notFound();
  const creado = "nuevo" in (await searchParams);

  return (
    <>
      <Link className={estilos.volver} href="/panel/contenido">
        Volver a proyectos
      </Link>
      <header className={panel.cabecera}>
        <h1>{p ? "Editar proyecto" : "Nuevo proyecto"}</h1>
      </header>
      <Editor key={id} accion={guardarProyecto} aviso={creado ? "Proyecto creado." : undefined}>
        {p && <input type="hidden" name="id" value={p.id} />}
        <label>
          Nombre
          <input name="nombre" required maxLength={60} defaultValue={p?.nombre} />
        </label>
        <label>
          Tipo de obra
          <input
            name="tipo"
            required
            maxLength={40}
            placeholder="Nave industrial, puente…"
            defaultValue={p?.tipo}
          />
        </label>
        <label>
          Descripción corta
          <textarea name="texto" rows={3} required maxLength={200} defaultValue={p?.texto} />
        </label>
        <CampoFoto imagen={p?.imagen ?? null} alt={p?.alt ?? ""} />
        <label className={estilos.casilla}>
          <input type="checkbox" name="publicado" defaultChecked={p?.publicado} />
          Mostrar en la página
        </label>
      </Editor>
    </>
  );
}
