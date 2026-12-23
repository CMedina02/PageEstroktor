import Image from "next/image";
import { buscarMedio } from "@/lib/medios";
import estilos from "./foto.module.css";

type Props = {
  /** Ruta dentro de la carpeta de contenido; null, o una foto que ya no existe, muestra un fondo liso. */
  imagen: string | null;
  alt: string;
  /** Ancho que ocupa en pantalla, para descargar el tamaño justo. */
  sizes: string;
  principal?: boolean;
};

/** Foto que llena a su contenedor; este debe tener `position: relative`. */
export async function Foto({ imagen, alt, sizes, principal = false }: Props) {
  if (!imagen || !(await buscarMedio(imagen))) return <div className={estilos.vacia} />;
  return (
    <Image
      className={estilos.foto}
      src={`/medios/${imagen}`}
      alt={alt}
      sizes={sizes}
      fill
      preload={principal}
      fetchPriority={principal ? "high" : undefined}
    />
  );
}
