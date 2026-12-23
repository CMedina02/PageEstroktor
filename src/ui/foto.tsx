import Image from "next/image";
import estilos from "./foto.module.css";

type Props = {
  /** Ruta dentro de la carpeta de contenido; null muestra un fondo liso. */
  imagen: string | null;
  alt: string;
  /** Ancho que ocupa en pantalla, para descargar el tamaño justo. */
  sizes: string;
  principal?: boolean;
};

/** Foto que llena a su contenedor; este debe tener `position: relative`. */
export function Foto({ imagen, alt, sizes, principal = false }: Props) {
  if (!imagen) return <div className={estilos.vacia} />;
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
