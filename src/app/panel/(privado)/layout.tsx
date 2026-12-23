import type { ReactNode } from "react";
import { exigeUsuario } from "@/modules/usuarios/sesion";
import { salir } from "@/modules/usuarios/acciones";
import { Logotipo } from "@/ui/logotipo";
import estilos from "@/ui/panel/panel.module.css";
import { Vigilante } from "@/ui/panel/vigilante";

export default async function LayoutPrivado({ children }: { children: ReactNode }) {
  await exigeUsuario();
  return (
    <>
      <Vigilante />
      <header className={estilos.barra}>
        <Logotipo />
        <form action={salir}>
          <button className="boton">Cerrar sesión</button>
        </form>
      </header>
      <main className={estilos.contenido}>{children}</main>
    </>
  );
}
