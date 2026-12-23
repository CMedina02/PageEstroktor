"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import type { Resultado } from "@/lib/resultado";
import estilos from "./contenido.module.css";

type Props = {
  accion: (previo: Resultado | null, formulario: FormData) => Promise<Resultado>;
  /** Aviso inicial, por ejemplo al llegar de crear algo. */
  aviso?: string;
  children: ReactNode;
};

/** Formulario del panel: guarda sin perder lo escrito y avisa si se cierra la página con cambios. */
export function Editor({ accion, aviso, children }: Props) {
  const [resultado, enviar, guardando] = useActionState(accion, null);
  const [cambios, setCambios] = useState(false);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!resultado || resultado.ok || !resultado.campo) return;
    const campos = ref.current?.querySelectorAll<HTMLElement>(`[name="${resultado.campo}"]`);
    (campos?.[resultado.indice ?? 0] ?? campos?.[0])?.focus();
  }, [resultado]);

  useEffect(() => {
    if (!cambios) return;
    const avisa = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", avisa);
    return () => removeEventListener("beforeunload", avisa);
  }, [cambios]);

  const estado = guardando
    ? "Guardando…"
    : cambios
      ? "Hay cambios sin guardar."
      : (resultado?.mensaje ?? aviso);

  return (
    <form
      ref={ref}
      action={enviar}
      className={`ficha ${estilos.editor}`}
      aria-busy={guardando}
      onInput={() => setCambios(true)}
      onSubmit={(e) => {
        e.preventDefault();
        if (guardando) return;
        const datos = new FormData(e.currentTarget);
        setCambios(false);
        startTransition(() => enviar(datos));
      }}
    >
      {children}
      <div className={estilos.guardar}>
        <button className="boton oscuro">Guardar</button>
        <p role="status">{estado}</p>
      </div>
    </form>
  );
}
