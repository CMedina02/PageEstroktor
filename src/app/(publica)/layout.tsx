import type { ReactNode } from "react";
import { Encabezado } from "@/ui/encabezado";
import { Pie } from "@/ui/pie";
import { Whatsapp } from "@/ui/whatsapp";

export default function LayoutPublico({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="saltar" href="#contenido">
        Saltar al contenido
      </a>
      <Encabezado />
      <main id="contenido">{children}</main>
      <Pie />
      <Whatsapp />
    </>
  );
}
