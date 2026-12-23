"use client";

import { useState, type ReactNode } from "react";
import estilos from "./obras.module.css";

/** Con ratón o teclado la tarjeta se abre desde CSS; en pantallas táctiles se abre y cierra al tocarla. */
export function TarjetaObra({ children }: { children: ReactNode }) {
  const [abierta, setAbierta] = useState(false);
  return (
    <li
      className={estilos.tarjeta}
      data-abierta={abierta || undefined}
      onClick={(e) => {
        if ((e.target as Element).closest("a") || matchMedia("(hover: hover)").matches) return;
        setAbierta(!abierta);
      }}
    >
      {children}
    </li>
  );
}
