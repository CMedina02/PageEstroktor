import type { Metadata } from "next";
import Link from "next/link";
import { exigeUsuario } from "@/modules/usuarios/sesion";
import panel from "@/ui/panel/panel.module.css";
import { CabeceraContenido } from "@/ui/panel/pestanas-contenido";
import { SECCIONES } from "@/ui/panel/secciones";

export const metadata: Metadata = { title: "Textos" };

export default async function Textos() {
  await exigeUsuario();
  return (
    <>
      <CabeceraContenido actual="textos" />
      <ul className={panel.filas}>
        {Object.entries(SECCIONES).map(([clave, { nombre, detalle }]) => (
          <li key={clave}>
            <div>
              <strong>{nombre}</strong>
              <small>{detalle}</small>
            </div>
            <Link className="boton" href={`/panel/contenido/textos/${clave}`} aria-label={`Editar ${nombre}`}>
              Editar
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
