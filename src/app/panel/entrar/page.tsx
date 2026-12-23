import { redirect } from "next/navigation";
import { usuarioActual } from "@/modules/usuarios/sesion";
import { Logotipo } from "@/ui/logotipo";
import { Acceso } from "@/ui/panel/acceso";
import estilos from "@/ui/panel/panel.module.css";

export default async function Entrar() {
  if (await usuarioActual()) redirect("/panel");
  return (
    <main className={estilos.acceso}>
      <div className="ficha">
        <Logotipo />
        <h1>Entrar al panel</h1>
        <Acceso />
      </div>
    </main>
  );
}
