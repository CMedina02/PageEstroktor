"use client";

import { useActionState } from "react";
import { entrar } from "@/modules/usuarios/acciones";
import estilos from "./panel.module.css";

export function Acceso() {
  const [intento, accion, enviando] = useActionState(entrar, null);
  return (
    <form action={accion} className={estilos.formulario}>
      <label>
        Correo
        <input
          name="correo"
          type="email"
          autoComplete="username"
          required
          maxLength={254}
          defaultValue={intento?.correo}
        />
      </label>
      <label>
        Contraseña
        <input name="contrasena" type="password" autoComplete="current-password" required maxLength={128} />
      </label>
      <button className="boton oscuro" disabled={enviando}>
        {enviando ? "Entrando…" : "Entrar"}
      </button>
      <p role="alert">{intento?.mensaje}</p>
    </form>
  );
}
