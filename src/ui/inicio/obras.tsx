import type { Proyecto } from "@/modules/contenido/servicio";
import { Foto } from "../foto";
import { Icono } from "../icono";
import estilos from "./obras.module.css";
import { TarjetaObra } from "./tarjeta-obra";

export function Obras({ obras }: { obras: Proyecto[] }) {
  return (
    <section id="obras" aria-labelledby="titulo-obras">
      <header className="titulo">
        <Icono nombre="edificio" placa />
        <h2 id="titulo-obras">Obras que ya están en pie</h2>
      </header>
      <ul className={estilos.obras}>
        {obras.map(({ id, nombre, tipo, texto, imagen, alt }) => (
          <TarjetaObra key={id}>
            <div className={estilos.marco}>
              <Foto
                imagen={imagen}
                alt={alt || `${tipo}: ${nombre}`}
                sizes="(max-width: 700px) 92vw, (max-width: 1360px) 48vw, 620px"
              />
            </div>
            <div className={estilos.nombre}>
              <h3>{nombre}</h3>
              <p>{tipo}</p>
            </div>
            <div className={estilos.detalle}>
              <p>{texto}</p>
              <a className="boton oscuro" href="#cotizar">
                Cotizar algo similar
              </a>
            </div>
          </TarjetaObra>
        ))}
      </ul>
    </section>
  );
}
