import type { Inicio } from "@/modules/contenido/inicio";
import { Foto } from "../foto";
import { Icono } from "../icono";
import estilos from "./servicios.module.css";

export function Servicios({ servicios }: Pick<Inicio, "servicios">) {
  return (
    <section id="servicios" aria-labelledby="titulo-servicios">
      <header className="titulo">
        <Icono nombre="nave" placa />
        <h2 id="titulo-servicios">Qué construimos</h2>
      </header>
      <ul className={estilos.catalogo}>
        {servicios.map(({ nombre, texto, icono, imagen }) => (
          <li key={nombre} className={estilos.tarjeta}>
            <div className={estilos.foto}>
              <Foto imagen={imagen} alt="" sizes="(max-width: 700px) 92vw, (max-width: 1360px) 48vw, 620px" />
            </div>
            <div className={estilos.texto}>
              <Icono nombre={icono} placa />
              <h3>{nombre}</h3>
              <p>{texto}</p>
              <a href="#cotizar" aria-label={`Cotizar ${nombre}`}>
                Cotizar
              </a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
