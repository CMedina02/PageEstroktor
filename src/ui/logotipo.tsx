import Image from "next/image";
import { buscarMedio } from "@/lib/medios";

/** Logotipo de la carpeta de contenido; si no existe, el nombre en texto. */
export async function Logotipo() {
  const logo = await buscarMedio("marca/logo.png");
  return logo ? (
    <Image src="/medios/marca/logo.png" alt="Estroktor" width={190} height={27} loading="eager" />
  ) : (
    "Estroktor"
  );
}
