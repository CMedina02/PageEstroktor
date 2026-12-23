"use client";

import { useRef, useState, useTransition } from "react";
import { moverCorreo } from "@/modules/correo/acciones";
import type { Bandeja } from "@/modules/correo/bandejas";
import contenido from "./contenido.module.css";
import estilos from "./panel.module.css";

export type CorreoVisible = {
  id: number;
  nombre: string;
  correo: string;
  asunto: string;
  texto: string;
  motivo: string;
  dia: string;
};

const MOVER: Record<Bandeja, [Bandeja, string][]> = {
  cotizacion: [["descartado", "No es cotización"]],
  revisar: [
    ["cotizacion", "Es cotización"],
    ["descartado", "Descartar"],
  ],
  descartado: [["cotizacion", "Es cotización"]],
};
const AVISO: Record<Bandeja, string> = {
  cotizacion: "Movido a Cotización o compra. Ya está en Contactos.",
  revisar: "Movido a Por revisar.",
  descartado: "Movido a Descartado.",
};

/** Correos de una bandeja, con lectura y botones para moverlos. */
export function ListaCorreos({ correos, bandeja }: { correos: CorreoVisible[]; bandeja: Bandeja }) {
  const [elegido, setElegido] = useState<CorreoVisible | null>(null);
  const [aviso, setAviso] = useState("");
  const [moviendo, inicia] = useTransition();
  const ventana = useRef<HTMLDialogElement>(null);

  const botones = (c: CorreoVisible) =>
    MOVER[bandeja].map(([destino, texto]) => (
      <button
        key={destino}
        type="button"
        className="boton"
        aria-label={`${texto}: ${c.asunto}`}
        disabled={moviendo}
        onClick={() =>
          inicia(async () => {
            try {
              await moverCorreo(c.id, destino);
              setAviso(AVISO[destino]);
              ventana.current?.close();
            } catch {
              setAviso("No se pudo mover. Inténtalo de nuevo.");
            }
          })
        }
      >
        {texto}
      </button>
    ));

  return (
    <>
      <p className={estilos.aviso} role="status">
        {aviso}
      </p>
      {correos.length === 0 ? (
        <p className={`${estilos.filas} ${estilos.vacio}`}>No hay correos en esta bandeja.</p>
      ) : (
        <ul className={estilos.filas}>
          {correos.map((c) => (
            <li key={c.id}>
              <div>
                <strong>{c.asunto}</strong>
                <small>
                  {c.nombre}, {c.dia}
                </small>
                <small className={estilos.motivo}>{c.motivo}</small>
              </div>
              <div className={contenido.acciones}>
                <button
                  type="button"
                  className="boton"
                  aria-label={`Leer: ${c.asunto}`}
                  onClick={() => {
                    setElegido(c);
                    ventana.current?.showModal();
                  }}
                >
                  Leer
                </button>
                {botones(c)}
              </div>
            </li>
          ))}
        </ul>
      )}
      <dialog
        ref={ventana}
        className={estilos.cajon}
        aria-labelledby="asunto-correo"
        onClose={() => setElegido(null)}
      >
        {elegido && (
          <>
            <button type="button" className="boton" onClick={() => ventana.current?.close()}>
              Cerrar
            </button>
            <h2 id="asunto-correo">{elegido.asunto}</h2>
            <p className={estilos.detalles}>{elegido.texto || "El correo no trae texto."}</p>
            <dl>
              {[
                ["De", elegido.nombre],
                ["Correo", elegido.correo],
                ["Fecha", elegido.dia],
                ["Motivo", elegido.motivo],
              ].map(([nombre, valor]) => (
                <div key={nombre}>
                  <dt>{nombre}</dt>
                  <dd>{valor}</dd>
                </div>
              ))}
            </dl>
            <div className={contenido.acciones}>{botones(elegido)}</div>
          </>
        )}
      </dialog>
    </>
  );
}
