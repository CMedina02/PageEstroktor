import type { Textos } from "@/modules/contenido/esquema";
import { Foto } from "../foto";
import { Icono } from "../icono";
import { Escena } from "./escena";
import estilos from "./historia.module.css";

const ETAPAS = [
  ["plano", "Diseño"],
  ["fabrica", "Fabricación"],
  ["montaje", "Montaje"],
  ["nave", "Entrega"],
] as const;

export function Historia({ portada, proceso }: Pick<Textos, "portada" | "proceso">) {
  return (
    <Escena id="inicio" className={estilos.historia} aria-labelledby="titulo-inicio">
      <div className={estilos.escenario} data-parte="escenario">
        <div className={estilos.cielo} data-parte="cielo">
          <Foto imagen={portada.imagen} alt={portada.alt} sizes="100vw" principal />
        </div>
        <p className={estilos.rotulo} data-parte="rotulo" aria-hidden="true">
          {proceso.rotulo}
        </p>
        <div className={estilos.saludo} data-parte="saludo">
          <h1 id="titulo-inicio">
            {portada.titulo.map((linea) => (
              <span key={linea}>{linea} </span>
            ))}
          </h1>
          <p>{portada.texto}</p>
          <div className={estilos.acciones}>
            <a className="boton" href="#cotizar">
              Cotizar proyecto
            </a>
            <a className={estilos.vidrio} href="#obras">
              Ver obras
            </a>
          </div>
        </div>
        <div className={estilos.panel} data-parte="panel">
          <div className={estilos.etapas} data-parte="etapas" role="group" aria-label="Etapas de una obra">
            {ETAPAS.map(([icono, nombre]) => (
              <button key={nombre} type="button">
                <Icono nombre={icono} />
                {nombre}
              </button>
            ))}
          </div>
          <div className={estilos.cuerpo}>
            <div className={estilos.pasos}>
              {proceso.pasos.map((paso) => (
                <article key={paso.titulo}>
                  <h2>{paso.titulo}</h2>
                  <p>{paso.texto}</p>
                </article>
              ))}
            </div>
            <div className={estilos.visor}>
              <canvas role="img" aria-label="Dibujo en tres dimensiones de una nave que se arma por etapas" />
              <div className={estilos.final} data-parte="final">
                {proceso.imagen && (
                  <Foto
                    imagen={proceso.imagen}
                    alt={proceso.alt}
                    sizes="(max-width: 760px) 95vw, (max-width: 1360px) 62vw, 830px"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
        <svg
          className={estilos.suelo}
          data-parte="suelo"
          viewBox="0 0 1200 140"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path fill="var(--fondo)" d="M0 140V96L1200 36V140Z" />
          <path fill="var(--acero)" d="M0 96L1200 36V50L0 110Z" />
        </svg>
      </div>
      <span id="proceso" className={estilos.ancla} />
    </Escena>
  );
}
