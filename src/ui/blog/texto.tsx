import Markdown from "react-markdown";
import estilos from "./blog.module.css";

const PERMITIDO = ["p", "h2", "h3", "strong", "em", "ul", "ol", "li", "blockquote", "a", "br"];

/** Texto con formato simple; el HTML que contenga se ignora. */
export function TextoLargo({ children }: { children: string }) {
  return (
    <div className={estilos.cuerpo}>
      <Markdown allowedElements={PERMITIDO} unwrapDisallowed skipHtml>
        {children}
      </Markdown>
    </div>
  );
}
