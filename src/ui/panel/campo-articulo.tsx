"use client";

import { useRef } from "react";
import estilos from "./contenido.module.css";

/* Cada botón pone una marca al inicio de las líneas elegidas o rodea la selección. */
const BOTONES: { texto: string; linea?: string; antes?: string; despues?: string; muestra: string }[] = [
  { texto: "Subtítulo", linea: "## ", muestra: "Subtítulo" },
  { texto: "Pregunta", linea: "### ", muestra: "¿Pregunta?" },
  { texto: "Lista", linea: "- ", muestra: "Punto de la lista" },
  { texto: "Cita", linea: "> ", muestra: "Texto destacado" },
  { texto: "Negrita", antes: "**", despues: "**", muestra: "texto" },
  { texto: "Enlace", antes: "[", despues: "](https://)", muestra: "texto del enlace" },
];

/** Cuadro del artículo con botones de formato; guarda texto simple, nunca HTML. */
export function CampoArticulo({ cuerpo }: { cuerpo: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);

  function aplica({ linea, antes = "", despues = "", muestra }: (typeof BOTONES)[number]) {
    const area = ref.current!;
    const { selectionStart: desde, selectionEnd: hasta, value } = area;
    const elegido = value.slice(desde, hasta) || muestra;
    let nuevo = antes + elegido + despues;
    if (linea) {
      /* los párrafos y títulos se separan con una línea en blanco */
      const previo = value.slice(0, desde);
      const salto = !previo || previo.endsWith("\n\n") ? "" : previo.endsWith("\n") ? "\n" : "\n\n";
      nuevo = salto + elegido.replace(/^/gm, linea);
    }
    area.setRangeText(nuevo, desde, hasta, "end");
    area.dispatchEvent(new Event("input", { bubbles: true }));
    area.focus();
  }

  return (
    <div>
      <label htmlFor="cuerpo">Artículo</label>
      <div className={estilos.formato} role="group" aria-label="Formato">
        {BOTONES.map((b) => (
          <button key={b.texto} type="button" onClick={() => aplica(b)}>
            {b.texto}
          </button>
        ))}
      </div>
      <textarea
        ref={ref}
        id="cuerpo"
        name="cuerpo"
        rows={22}
        required
        maxLength={30000}
        defaultValue={cuerpo}
        aria-describedby="ayuda-cuerpo"
      />
      <small id="ayuda-cuerpo">
        Deja una línea en blanco entre párrafos. Guarda y abre la vista previa para ver cómo queda.
      </small>
    </div>
  );
}
