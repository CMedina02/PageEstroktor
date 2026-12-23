import { leeTexto, proyectosPublicados } from "@/modules/contenido/servicio";
import { Historia } from "@/ui/inicio/historia";
import { Obras } from "@/ui/inicio/obras";
import { Servicios } from "@/ui/inicio/servicios";
import estilos from "./page.module.css";

export default async function Principal() {
  const [portada, proceso, servicios, obras] = await Promise.all([
    leeTexto("portada"),
    leeTexto("proceso"),
    leeTexto("servicios"),
    proyectosPublicados(),
  ]);
  return (
    <>
      <Historia portada={portada} proceso={proceso} />
      <div className={estilos.malla}>
        <Servicios servicios={servicios} />
        {obras.length > 0 && <Obras obras={obras} />}
      </div>
    </>
  );
}
