import type { ReactNode } from "react";
import { Encabezado } from "@/ui/encabezado";
import type { Enlace } from "@/ui/menu";
import { Pie } from "@/ui/pie";
import { Whatsapp } from "@/ui/whatsapp";

const ENLACES: Enlace[] = [
  ["/#inicio", "Inicio"],
  ["/#servicios", "Servicios"],
  ["/#obras", "Obras"],
  ["/#proceso", "Proceso"],
  ["/blog", "Blog"],
];

export default function LayoutPublico({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="saltar" href="#contenido">
        Saltar al contenido
      </a>
      <Encabezado inicio="/" etiqueta="inicio" enlaces={ENLACES}>
        <a className="boton oscuro" href="#cotizar">
          Cotizar
        </a>
      </Encabezado>
      <main id="contenido">{children}</main>
      <Pie />
      <Whatsapp />
    </>
  );
}
