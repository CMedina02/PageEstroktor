"use client";

import { useState, type ReactNode } from "react";

/** Contenedor de los formularios. Por ahora valida pero no envía: el guardado llega con los contactos. */
export function Formulario({ className, children }: { className?: string; children: ReactNode }) {
  const [aviso, setAviso] = useState("");
  return (
    <form
      method="post"
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        setAviso("Los datos son correctos. El envío aún no está activo.");
      }}
    >
      {children}
      <p role="status">{aviso}</p>
    </form>
  );
}
