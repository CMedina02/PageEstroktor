import Link from "next/link";
import estilos from "./panel.module.css";

const SECCIONES = [
  ["proyectos", "Proyectos", "/panel/contenido"],
  ["blog", "Blog", "/panel/contenido/blog"],
  ["textos", "Textos", "/panel/contenido/textos"],
] as const;

/** Encabezado de las listas de contenido, con el botón para crear si aplica. */
export function CabeceraContenido({
  actual,
  nuevo,
}: {
  actual: (typeof SECCIONES)[number][0];
  nuevo?: readonly [href: string, texto: string];
}) {
  return (
    <>
      <header className={estilos.cabecera}>
        <h1>Contenido</h1>
        {nuevo && (
          <Link className="boton oscuro" href={nuevo[0]}>
            {nuevo[1]}
          </Link>
        )}
      </header>
      <nav className={estilos.pestanas} aria-label="Tipo de contenido">
        {SECCIONES.map(([clave, nombre, href]) => (
          <Link key={clave} href={href} aria-current={clave === actual ? "page" : undefined}>
            {nombre}
          </Link>
        ))}
      </nav>
    </>
  );
}
