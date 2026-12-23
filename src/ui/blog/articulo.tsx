import Markdown from "react-markdown";
import { diaMexico, fechaLarga } from "@/lib/fechas";
import type { Articulo } from "@/modules/contenido/servicio";
import { Foto } from "../foto";
import estilos from "./blog.module.css";

const PERMITIDO = ["p", "h2", "h3", "strong", "em", "ul", "ol", "li", "blockquote", "a", "br"];

/** Artículo completo. El texto se interpreta como formato simple: el HTML que contenga se ignora. */
export function VistaArticulo({ articulo: a }: { articulo: Articulo }) {
  return (
    <article className={estilos.articulo}>
      <header>
        <h1>{a.titulo}</h1>
        <p>{a.resumen}</p>
        {a.publicadoEn && <time dateTime={diaMexico(a.publicadoEn)}>{fechaLarga(a.publicadoEn)}</time>}
      </header>
      {a.imagen && (
        <div className={estilos.foto}>
          <Foto imagen={a.imagen} alt={a.alt} sizes="(max-width: 1060px) 92vw, 1000px" principal />
        </div>
      )}
      <div className={estilos.cuerpo}>
        <Markdown allowedElements={PERMITIDO} unwrapDisallowed skipHtml>
          {a.cuerpo}
        </Markdown>
      </div>
    </article>
  );
}
