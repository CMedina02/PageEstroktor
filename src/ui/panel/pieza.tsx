import type { ReactNode } from "react";
import { Foto } from "../foto";
import estilos from "./contenido.module.css";

type Props = {
  imagen: string | null;
  titulo: string;
  detalle: string;
  publicado: boolean;
  children: ReactNode;
};

/** Renglón de un proyecto o artículo con su estado y sus botones. */
export function Pieza({ imagen, titulo, detalle, publicado, children }: Props) {
  return (
    <li>
      <span className={estilos.miniatura}>
        <Foto imagen={imagen} alt="" sizes="72px" />
      </span>
      <div>
        <strong>{titulo}</strong>
        <small>{detalle}</small>
      </div>
      <span className={estilos.estado} data-publicado={publicado || undefined}>
        {publicado ? "Publicado" : "Oculto"}
      </span>
      <div className={estilos.acciones}>{children}</div>
    </li>
  );
}
