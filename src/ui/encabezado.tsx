import Image from "next/image";
import Link from "next/link";
import { buscarMedio } from "@/lib/medios";
import estilos from "./encabezado.module.css";
import { Menu } from "./menu";

export async function Encabezado() {
  const logo = await buscarMedio("marca/logo.png");
  return (
    <header className={estilos.barra}>
      <Link href="/" className={estilos.marca} aria-label="Estroktor, inicio">
        {logo ? <Image src="/medios/marca/logo.png" alt="" width={190} height={27} priority /> : "Estroktor"}
      </Link>
      <Menu />
    </header>
  );
}
