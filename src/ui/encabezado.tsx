import Link from "next/link";
import estilos from "./encabezado.module.css";
import { Logotipo } from "./logotipo";
import { Menu } from "./menu";

export function Encabezado() {
  return (
    <header className={estilos.barra}>
      <Link href="/" className={estilos.marca} aria-label="Estroktor, inicio">
        <Logotipo />
      </Link>
      <Menu />
    </header>
  );
}
