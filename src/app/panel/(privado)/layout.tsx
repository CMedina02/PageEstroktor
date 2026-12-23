import type { ReactNode } from "react";
import { salir } from "@/modules/usuarios/acciones";
import { exigeUsuario } from "@/modules/usuarios/sesion";
import { Encabezado } from "@/ui/encabezado";
import type { Enlace } from "@/ui/menu";
import estilos from "@/ui/panel/panel.module.css";
import { Vigilante } from "@/ui/panel/vigilante";

const ENLACES: Enlace[] = [
  ["/panel", "Resumen"],
  ["/panel/contactos", "Contactos"],
  ["/panel/contenido", "Contenido"],
];

export default async function LayoutPrivado({ children }: { children: ReactNode }) {
  await exigeUsuario();
  return (
    <>
      <a className="saltar" href="#contenido">
        Saltar al contenido
      </a>
      <Vigilante />
      <Encabezado inicio="/panel" etiqueta="panel" enlaces={ENLACES}>
        <a href="/" target="_blank">
          Ver la página
        </a>
        <form action={salir}>
          <button className="boton">Cerrar sesión</button>
        </form>
      </Encabezado>
      <main id="contenido" className={estilos.contenido}>
        {children}
      </main>
    </>
  );
}
