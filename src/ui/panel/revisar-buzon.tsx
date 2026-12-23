"use client";

import { useActionState } from "react";
import { revisarBuzon } from "@/modules/correo/acciones";
import estilos from "./panel.module.css";

/** Botón para leer el buzón sin esperar a la revisión automática. */
export function RevisarBuzon({ estado }: { estado: string }) {
  const [resultado, revisar, revisando] = useActionState(revisarBuzon, null);
  return (
    <form action={revisar} className={estilos.revisar}>
      <p role="status">{revisando ? "Revisando…" : (resultado?.mensaje ?? estado)}</p>
      <button className="boton" disabled={revisando}>
        Revisar ahora
      </button>
    </form>
  );
}
