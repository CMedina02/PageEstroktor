"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";
import estilos from "./encabezado.module.css";

export type Enlace = readonly [href: string, texto: string];

/* En pantallas chicas es un popover nativo: abre, cierra con Escape y anuncia su estado sin código extra. */
export function Menu({
  etiqueta,
  enlaces,
  children,
}: {
  etiqueta: string;
  enlaces: Enlace[];
  children: ReactNode;
}) {
  const ruta = usePathname();
  /* de los enlaces que contienen la ruta actual, el más específico */
  const actual = enlaces
    .map(([href]) => href)
    .filter((href) => ruta === href || ruta.startsWith(`${href}/`))
    .sort((a, b) => a.length - b.length)
    .at(-1);
  const cierra = (e: MouseEvent<HTMLElement>) => {
    const menu = e.currentTarget;
    if ((e.target as Element).closest("a") && menu.matches(":popover-open")) menu.hidePopover();
  };

  return (
    <>
      <button type="button" className={`boton ${estilos.abrir}`} popoverTarget="menu">
        Menú
      </button>
      <nav id="menu" popover="auto" aria-label={etiqueta} className={estilos.menu} onClick={cierra}>
        {enlaces.map(([href, texto]) => (
          <Link key={href} href={href} aria-current={href === actual ? "page" : undefined}>
            {texto}
          </Link>
        ))}
        {children}
      </nav>
    </>
  );
}
