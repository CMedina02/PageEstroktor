"use client";

import { useState, type FormEvent } from "react";
import { pedirCotizacion } from "@/modules/contactos/acciones";
import { AvisoCorto } from "../aviso-corto";
import { Formulario } from "../formulario";
import estilos from "./cotizar.module.css";
import { Puente } from "./puente";

/* cada dato ilumina una parte del puente y explica para qué sirve */
const ETAPAS = [
  ["nombre", "Columnas", "Reciben el peso del puente y lo llevan al terreno."],
  ["telefono", "Accesos", "Permiten subir y cruzar sin pisar la carretera."],
  ["ciudad", "Armadura", "Se monta con grúa. Sus diagonales llevan la carga a los apoyos."],
  ["detalles", "Protección", "Cuida a quien cruza y a quien pasa por abajo."],
] as const;

export function Cotizar({ tipos }: { tipos: readonly string[] }) {
  const [listas, setListas] = useState<boolean[]>(ETAPAS.map(() => false));
  const [ultima, setUltima] = useState<number | null>(null);
  const [enUso, setEnUso] = useState(false);

  function alEscribir(e: FormEvent<HTMLDivElement>) {
    const datos = new FormData(e.currentTarget.querySelector("form")!);
    const nuevas = ETAPAS.map(([campo]) => String(datos.get(campo)).trim() !== "");
    const cambio = nuevas.findIndex((lista, i) => lista && (enUso || !listas[i]));
    setEnUso(false);
    setListas(nuevas);
    if (cambio >= 0) setUltima(cambio);
    else if (!nuevas.some(Boolean)) setUltima(null);
  }

  function alEnviar() {
    setListas(ETAPAS.map(() => true));
    setEnUso(true);
  }

  return (
    <div onInput={alEscribir}>
      <div className={estilos.escena}>
        <Puente etapas={listas} enUso={enUso} />
      </div>
      <div className={`ficha ${estilos.tarjeta}`}>
        <p className={estilos.etapa} aria-live="polite">
          {enUso ? (
            <strong>El puente ya está en uso.</strong>
          ) : ultima === null ? (
            "Cada dato que nos das ilumina una parte del puente y explica para qué sirve."
          ) : (
            <>
              <strong>{ETAPAS[ultima][1]}.</strong> {ETAPAS[ultima][2]}
            </>
          )}
        </p>
        <Formulario accion={pedirCotizacion} alEnviar={alEnviar} className={estilos.formulario}>
          <label>
            Nombre
            <input name="nombre" autoComplete="name" required maxLength={120} />
          </label>
          <label>
            Teléfono
            <input name="telefono" type="tel" autoComplete="tel" required minLength={10} maxLength={20} />
          </label>
          <label>
            Tipo de proyecto
            <select name="tipo">
              {tipos.map((tipo) => (
                <option key={tipo}>{tipo}</option>
              ))}
            </select>
          </label>
          <label>
            Ciudad de la obra
            <input name="ciudad" autoComplete="address-level2" maxLength={120} />
          </label>
          <label className={estilos.ancho}>
            Detalles (opcional)
            <textarea name="detalles" rows={1} maxLength={2000} />
          </label>
          <div className={estilos.enviar}>
            <AvisoCorto />
            <button className="boton oscuro">Pedir cotización</button>
          </div>
        </Formulario>
      </div>
    </div>
  );
}
