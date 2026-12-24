"use client";

import { useEffect, useRef } from "react";
import type { Estado, montaEscena } from "./escena";
import estilos from "./cotizar.module.css";

/** Puente en tres dimensiones. El código se descarga cuando la persona se acerca al pie. */
export function Puente({ etapas, enUso }: Estado) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const escena = useRef<ReturnType<typeof montaEscena>>(null);
  const estado = useRef<Estado>({ etapas, enUso });

  useEffect(() => {
    estado.current = { etapas, enUso };
    escena.current?.actualiza(estado.current);
  }, [etapas, enUso]);

  useEffect(() => {
    const canvas = lienzo.current!;
    let vigente = true;
    let visible = false;

    async function carga() {
      const { montaEscena } = await import("./escena");
      if (!vigente) return;
      escena.current = montaEscena(canvas);
      escena.current.actualiza(estado.current);
      escena.current.muestra(visible);
      await escena.current.preparada;
      canvas.dataset.lista = "";
    }

    const cerca = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        cerca.disconnect();
        /* sin aceleración gráfica queda la imagen del puente terminado */
        carga().catch(() => (canvas.dataset.falla = ""));
      },
      { rootMargin: "900px" },
    );
    const vista = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        escena.current?.muestra(visible);
      },
      { threshold: 0.3 },
    );
    cerca.observe(canvas);
    vista.observe(canvas);
    return () => {
      vigente = false;
      cerca.disconnect();
      vista.disconnect();
      escena.current?.quita();
      escena.current = null;
    };
  }, []);

  return (
    <canvas
      ref={lienzo}
      className={estilos.lienzo}
      role="img"
      aria-label="Puente peatonal sobre una carretera que se arma por etapas, con personas que lo cruzan"
    />
  );
}
