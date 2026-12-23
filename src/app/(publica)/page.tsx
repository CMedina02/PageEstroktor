import { metadatos, origen } from "@/lib/sitio";
import { leeTexto, proyectosPublicados } from "@/modules/contenido/servicio";
import { DatosEstructurados } from "@/ui/datos-estructurados";
import { Historia } from "@/ui/inicio/historia";
import { Obras } from "@/ui/inicio/obras";
import { Servicios } from "@/ui/inicio/servicios";
import estilos from "./page.module.css";

export const metadata = metadatos({
  titulo: "Estructuras de acero y aluminio en México",
  descripcion:
    "Diseño, cálculo, fabricación y montaje de estructuras metálicas en México: naves industriales, arcotechos, puentes y parapetos de aluminio.",
  ruta: "/",
});

export default async function Principal() {
  const [portada, proceso, servicios, contacto, obras] = await Promise.all([
    leeTexto("portada"),
    leeTexto("proceso"),
    leeTexto("servicios"),
    leeTexto("contacto"),
    proyectosPublicados(),
  ]);
  return (
    <>
      <DatosEstructurados
        datos={{
          "@type": "Organization",
          name: "Estroktor",
          url: origen(),
          logo: `${origen()}/medios/marca/logo.png`,
          telephone: contacto.telefono,
          email: contacto.correo,
        }}
      />
      <Historia portada={portada} proceso={proceso} />
      <div className={estilos.malla}>
        <Servicios servicios={servicios} />
        {obras.length > 0 && <Obras obras={obras} />}
      </div>
    </>
  );
}
