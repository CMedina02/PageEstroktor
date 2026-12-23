import type { Metadata } from "next";
import Link from "next/link";
import { moverProyecto, publicarProyecto } from "@/modules/contenido/acciones";
import { listaProyectos } from "@/modules/contenido/servicio";
import { exigeUsuario } from "@/modules/usuarios/sesion";
import { Icono } from "@/ui/icono";
import estilos from "@/ui/panel/contenido.module.css";
import panel from "@/ui/panel/panel.module.css";
import { CabeceraContenido } from "@/ui/panel/pestanas-contenido";
import { Pieza } from "@/ui/panel/pieza";

export const metadata: Metadata = { title: "Proyectos" };

export default async function Proyectos() {
  await exigeUsuario();
  const proyectos = await listaProyectos();
  return (
    <>
      <CabeceraContenido actual="proyectos" nuevo={["/panel/contenido/proyectos/nuevo", "Nuevo proyecto"]} />
      {proyectos.length === 0 && <p className={`${panel.filas} ${panel.vacio}`}>Aún no hay proyectos.</p>}
      <ul className={panel.filas} hidden={proyectos.length === 0}>
        {proyectos.map((p, i) => (
          <Pieza key={p.id} imagen={p.imagen} titulo={p.nombre} detalle={p.tipo} publicado={p.publicado}>
            <form action={moverProyecto.bind(null, p.id, -1)}>
              <button
                className={`boton ${estilos.flecha}`}
                aria-label={`Subir ${p.nombre}`}
                disabled={i === 0}
              >
                <Icono nombre="subir" />
              </button>
            </form>
            <form action={moverProyecto.bind(null, p.id, 1)}>
              <button
                className={`boton ${estilos.flecha}`}
                aria-label={`Bajar ${p.nombre}`}
                disabled={i === proyectos.length - 1}
              >
                <Icono nombre="bajar" />
              </button>
            </form>
            <form action={publicarProyecto.bind(null, p.id, !p.publicado)}>
              <button className="boton" aria-label={`${p.publicado ? "Ocultar" : "Publicar"} ${p.nombre}`}>
                {p.publicado ? "Ocultar" : "Publicar"}
              </button>
            </form>
            <Link
              className="boton"
              href={`/panel/contenido/proyectos/${p.id}`}
              aria-label={`Editar ${p.nombre}`}
            >
              Editar
            </Link>
          </Pieza>
        ))}
      </ul>
    </>
  );
}
