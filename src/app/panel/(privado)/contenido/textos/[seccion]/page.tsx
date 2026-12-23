import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { guardarTexto } from "@/modules/contenido/acciones";
import type { Seccion } from "@/modules/contenido/esquema";
import { exigeUsuario } from "@/modules/usuarios/sesion";
import estilos from "@/ui/panel/contenido.module.css";
import { Editor } from "@/ui/panel/editor";
import panel from "@/ui/panel/panel.module.css";
import { SECCIONES } from "@/ui/panel/secciones";

export const metadata: Metadata = { title: "Editar textos" };

export default async function EditarTexto({ params }: PageProps<"/panel/contenido/textos/[seccion]">) {
  await exigeUsuario();
  const { seccion } = await params;
  if (!Object.hasOwn(SECCIONES, seccion)) notFound();
  const { nombre, campos } = SECCIONES[seccion as Seccion];

  return (
    <>
      <Link className={estilos.volver} href="/panel/contenido/textos">
        Volver a textos
      </Link>
      <header className={panel.cabecera}>
        <h1>{nombre}</h1>
      </header>
      <Editor accion={guardarTexto}>
        <input type="hidden" name="seccion" value={seccion} />
        {await campos()}
      </Editor>
    </>
  );
}
