"use client";

import { startTransition, useActionState, useEffect, useEffectEvent, useRef, type ReactNode } from "react";
import type { Resultado } from "@/lib/resultado";
import { visita } from "@/modules/contactos/visita";
import estilos from "./formulario.module.css";

type Props = {
  accion: (previo: Resultado | null, formulario: FormData) => Promise<Resultado>;
  className?: string;
  /** Se llama cuando los datos ya se guardaron. */
  alEnviar?: () => void;
  children: ReactNode;
};

/** Formulario de contacto: envía, avisa el resultado y conserva lo escrito si algo falla. */
export function Formulario({ accion, className, alEnviar, children }: Props) {
  const avisa = useEffectEvent(() => alEnviar?.());
  const [resultado, enviar, enviando] = useActionState(accion, null);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!resultado) return;
    if (resultado.ok) {
      ref.current?.reset();
      avisa();
    }
    if (resultado.destino) location.assign(resultado.destino);
    if (resultado.campo) {
      ref.current?.querySelector<HTMLElement>(`[name="${resultado.campo}"]`)?.focus();
    }
  }, [resultado]);

  return (
    <form
      ref={ref}
      action={enviar}
      className={className}
      aria-busy={enviando}
      onSubmit={(e) => {
        e.preventDefault();
        if (enviando) return;
        const datos = new FormData(e.currentTarget);
        datos.set("visita", JSON.stringify(visita));
        startTransition(() => enviar(datos));
      }}
    >
      {children}
      <input
        name="referencia_interna"
        className={estilos.trampa}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
      />
      <p role="status" className={estilos.aviso}>
        {enviando ? "Enviando…" : resultado?.mensaje}
      </p>
    </form>
  );
}
