import type { Metadata } from "next";
import Link from "next/link";
import { fechaLarga } from "@/lib/fechas";
import { publicarArticulo } from "@/modules/contenido/acciones";
import { listaArticulos } from "@/modules/contenido/servicio";
import { exigeUsuario } from "@/modules/usuarios/sesion";
import panel from "@/ui/panel/panel.module.css";
import { CabeceraContenido } from "@/ui/panel/pestanas-contenido";
import { Pieza } from "@/ui/panel/pieza";

export const metadata: Metadata = { title: "Artículos" };

export default async function Blog() {
  await exigeUsuario();
  const articulos = await listaArticulos();
  return (
    <>
      <CabeceraContenido actual="blog" nuevo={["/panel/contenido/blog/nuevo", "Nuevo artículo"]} />
      {articulos.length === 0 && <p className={`${panel.filas} ${panel.vacio}`}>Aún no hay artículos.</p>}
      <ul className={panel.filas} hidden={articulos.length === 0}>
        {articulos.map((a) => (
          <Pieza
            key={a.id}
            imagen={a.imagen}
            titulo={a.titulo}
            detalle={a.publicadoEn ? fechaLarga(a.publicadoEn) : "Sin publicar"}
            publicado={a.publicado}
          >
            <form action={publicarArticulo.bind(null, a.id, !a.publicado)}>
              <button className="boton" aria-label={`${a.publicado ? "Ocultar" : "Publicar"} ${a.titulo}`}>
                {a.publicado ? "Ocultar" : "Publicar"}
              </button>
            </form>
            <Link className="boton" href={`/panel/contenido/blog/${a.id}`} aria-label={`Editar ${a.titulo}`}>
              Editar
            </Link>
          </Pieza>
        ))}
      </ul>
    </>
  );
}
