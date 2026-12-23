import Link from "next/link";
import type { ReactNode } from "react";
import estilos from "./encabezado.module.css";
import { Logotipo } from "./logotipo";
import { Menu, type Enlace } from "./menu";

type Props = {
  inicio: string;
  /** Nombre del menú para lectores de pantalla. */
  etiqueta: string;
  enlaces: Enlace[];
  /** Botones al final del menú. */
  children: ReactNode;
};

export function Encabezado({ inicio, etiqueta, enlaces, children }: Props) {
  return (
    <header className={estilos.barra}>
      <Link href={inicio} className={estilos.marca} aria-label={`Estroktor, ${etiqueta}`}>
        <Logotipo />
      </Link>
      <Menu etiqueta={etiqueta} enlaces={enlaces}>
        {children}
      </Menu>
    </header>
  );
}
