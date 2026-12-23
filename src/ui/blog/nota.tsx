import Link from "next/link";
import { diaMexico, fechaLarga } from "@/lib/fechas";
import type { Articulo } from "@/modules/contenido/servicio";
import { Foto } from "../foto";
import estilos from "./blog.module.css";

/** Artículo en la lista del blog. */
export function Nota({ articulo: a, principal = false }: { articulo: Articulo; principal?: boolean }) {
  return (
    <article className={`${estilos.nota} ${principal ? estilos.principal : ""}`}>
      {a.imagen && (
        <div>
          <Foto
            imagen={a.imagen}
            alt=""
            sizes={principal ? "(max-width: 860px) 92vw, 820px" : "(max-width: 860px) 92vw, 400px"}
            principal={principal}
          />
        </div>
      )}
      <h2>
        <Link href={`/${a.slug}`}>{a.titulo}</Link>
      </h2>
      <p>{a.resumen}</p>
      {a.publicadoEn && <time dateTime={diaMexico(a.publicadoEn)}>{fechaLarga(a.publicadoEn)}</time>}
    </article>
  );
}
