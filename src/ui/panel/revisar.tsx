"use client";

import { useActionState } from "react";
import type { Resultado } from "@/lib/resultado";
import estilos from "./panel.module.css";

type Props = { accion: () => Promise<Resultado>; estado: string; texto: string };

/** Botón para traer datos sin esperar a la revisión automática. */
export function Revisar({ accion, estado, texto }: Props) {
  const [resultado, revisar, revisando] = useActionState(accion, null);
  return (
    <form action={revisar} className={estilos.revisar}>
      <p role="status">{revisando ? "Un momento…" : (resultado?.mensaje ?? estado)}</p>
      <button className="boton" disabled={revisando}>
        {texto}
      </button>
    </form>
  );
}
