import { metadatos } from "@/lib/sitio";
import { leeTexto } from "@/modules/contenido/servicio";
import estilos from "@/ui/blog/blog.module.css";
import { TextoLargo } from "@/ui/blog/texto";
import pagina from "../page.module.css";

export const metadata = metadatos({
  titulo: "Aviso de privacidad",
  descripcion: "Qué datos personales usa Estroktor, para qué y cómo ejercer tus derechos.",
  ruta: "/aviso-de-privacidad",
});

export default async function AvisoDePrivacidad() {
  const { cuerpo } = await leeTexto("aviso");
  return (
    <div className={`${pagina.malla} ${pagina.interior}`}>
      <section>
        <article className={estilos.articulo}>
          <header>
            <h1>Aviso de privacidad</h1>
          </header>
          <TextoLargo>{cuerpo}</TextoLargo>
        </article>
      </section>
    </div>
  );
}
