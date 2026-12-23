import { metadatos } from "@/lib/sitio";
import { articulosPublicados } from "@/modules/contenido/servicio";
import estilos from "@/ui/blog/blog.module.css";
import { Nota } from "@/ui/blog/nota";
import { Icono } from "@/ui/icono";
import pagina from "../page.module.css";

export const metadata = metadatos({
  titulo: "Blog de estructuras metálicas",
  descripcion:
    "Notas para decidir mejor antes de construir: normas, ingeniería, proveedores y proyectos de estructuras metálicas.",
  ruta: "/blog-estructuras-metalicas",
});

export default async function Blog() {
  const articulos = await articulosPublicados();
  /* arriba va el más reciente que tenga foto */
  const principal = articulos.find((a) => a.imagen) ?? articulos[0];
  const resto = articulos.filter((a) => a !== principal);
  const recientes = resto.slice(0, 3);
  const anteriores = resto.slice(3);
  return (
    <div className={`${pagina.malla} ${pagina.interior}`}>
      <section className={estilos.revista} aria-labelledby="titulo-blog">
        <header className={estilos.cabecera}>
          <Icono nombre="periodico" placa />
          <h1 id="titulo-blog">Cuaderno de obra</h1>
          <p>Notas para decidir mejor antes de construir.</p>
        </header>
        {principal ? (
          <div className={estilos.portada}>
            <Nota articulo={principal} principal />
            {recientes.map((a) => (
              <Nota key={a.id} articulo={a} />
            ))}
          </div>
        ) : (
          <p>Pronto publicaremos el primer artículo.</p>
        )}
        {anteriores.length > 0 && (
          <div className={estilos.anteriores}>
            {anteriores.map((a) => (
              <Nota key={a.id} articulo={a} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
