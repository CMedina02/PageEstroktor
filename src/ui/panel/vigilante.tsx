"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { renovarSesion } from "@/modules/usuarios/acciones";

/** Alarga la sesión al cambiar de sección y al volver a la pestaña; si ya venció, lleva a la entrada. */
export function Vigilante() {
  const ruta = usePathname();
  const { replace } = useRouter();
  useEffect(() => {
    const revisa = async () => {
      if (document.visibilityState !== "visible") return;
      const abierta = await renovarSesion().catch(() => true); // sin conexión no se expulsa a nadie
      if (!abierta) replace("/panel/entrar");
    };
    void revisa();
    document.addEventListener("visibilitychange", revisa);
    return () => document.removeEventListener("visibilitychange", revisa);
  }, [ruta, replace]);
  return null;
}
