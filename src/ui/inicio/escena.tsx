"use client";

import { useEffect, useRef, type ComponentProps } from "react";
import { animaHistoria } from "./animacion";

/** Sección que se anima al desplazarse; el contenido llega ya armado desde el servidor. */
export function Escena(props: ComponentProps<"section">) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => animaHistoria(ref.current!), []);
  return <section ref={ref} {...props} />;
}
