"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";
import estilos from "./encabezado.module.css";

const ENLACES = [
  ["/#inicio", "Inicio"],
  ["/#servicios", "Servicios"],
  ["/#obras", "Obras"],
  ["/#proceso", "Proceso"],
  ["/blog", "Blog"],
] as const;

/* En pantallas chicas es un popover nativo: abre, cierra con Escape y anuncia su estado sin código extra. */
export function Menu() {
  const ruta = usePathname();
  const cierra = (e: MouseEvent<HTMLElement>) => {
    const menu = e.currentTarget;
    if ((e.target as Element).closest("a") && menu.matches(":popover-open")) menu.hidePopover();
  };

  return (
    <>
      <button type="button" className={`boton ${estilos.abrir}`} popoverTarget="menu">
        Menú
      </button>
      <nav id="menu" popover="auto" aria-label="Principal" className={estilos.menu} onClick={cierra}>
        {ENLACES.map(([href, texto]) => (
          <Link key={href} href={href} aria-current={ruta.startsWith(href) ? "page" : undefined}>
            {texto}
          </Link>
        ))}
        <a className="boton oscuro" href="#cotizar">
          Cotizar
        </a>
      </nav>
    </>
  );
}
