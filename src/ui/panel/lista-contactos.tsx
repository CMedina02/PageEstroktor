"use client";

import { useRef, useState, useTransition } from "react";
import type { Contacto } from "@/modules/contactos/consultas";
import { NOMBRE_CANAL, NOMBRE_ORIGEN } from "@/modules/contactos/origen";
import { borrarContacto } from "@/modules/contactos/panel";
import estilos from "./panel.module.css";

const POR_PAGINA = 25;
/* para buscar sin importar acentos ni mayúsculas */
const simple = (texto: string) => texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

type Props = { contactos: Contacto[]; vacio: string; conFiltros?: boolean };

/** Lista con ficha de cada contacto. La búsqueda ocurre en el navegador: así ningún nombre queda en la dirección. */
export function ListaContactos({ contactos, vacio, conFiltros = false }: Props) {
  const [busca, setBusca] = useState("");
  const [canal, setCanal] = useState("");
  const [origen, setOrigen] = useState("");
  const [visibles, setVisibles] = useState(POR_PAGINA);
  const [elegido, setElegido] = useState<Contacto | null>(null);
  const ventana = useRef<HTMLDialogElement>(null);

  const texto = simple(busca.trim());
  const encontrados = contactos.filter(
    (c) =>
      (!canal || c.canal === canal) &&
      (!origen || c.origen === origen) &&
      simple([c.nombre, c.telefono, c.correo, c.resumen, c.ciudad].join(" ")).includes(texto),
  );

  return (
    <>
      {conFiltros && contactos.length > 0 && (
        <div className={estilos.filtros}>
          <label>
            Buscar
            <input
              type="search"
              placeholder="Nombre, número o mensaje"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </label>
          <Filtro nombre="Contactó por" opciones={NOMBRE_CANAL} valor={canal} cambia={setCanal} />
          <Filtro nombre="Llegó desde" opciones={NOMBRE_ORIGEN} valor={origen} cambia={setOrigen} />
          <p role="status">
            {encontrados.length} {encontrados.length === 1 ? "contacto" : "contactos"}
          </p>
        </div>
      )}
      {encontrados.length === 0 ? (
        <p className={`${estilos.filas} ${estilos.vacio}`}>
          {contactos.length ? "Ningún contacto coincide. Cambia la búsqueda o los filtros." : vacio}
        </p>
      ) : (
        <ul className={estilos.filas}>
          {encontrados.slice(0, visibles).map((c) => (
            <li key={c.id}>
              <div>
                <strong>{c.nombre}</strong>
                <small>
                  {c.telefono ?? c.correo}. {c.resumen}
                </small>
              </div>
              <span className={estilos.dato}>
                <small>Contactó por</small>
                {c.canal}
              </span>
              <span className={estilos.dato}>
                <small>Llegó desde</small>
                {c.origen}
              </span>
              <span className={estilos.dia}>{c.dia}</span>
              <button
                type="button"
                className="boton"
                aria-label={`Ver ${c.nombre}`}
                onClick={() => {
                  setElegido(c);
                  ventana.current?.showModal();
                }}
              >
                Ver
              </button>
            </li>
          ))}
        </ul>
      )}
      {encontrados.length > visibles && (
        <p className={estilos.mas}>
          <button type="button" className="boton" onClick={() => setVisibles(visibles + POR_PAGINA)}>
            Ver más
          </button>
        </p>
      )}
      <dialog
        ref={ventana}
        className={estilos.cajon}
        aria-labelledby="nombre-contacto"
        onClose={() => setElegido(null)}
      >
        {elegido && <Ficha contacto={elegido} cierra={() => ventana.current?.close()} />}
      </dialog>
    </>
  );
}

function Filtro(p: {
  nombre: string;
  opciones: Record<string, string>;
  valor: string;
  cambia: (valor: string) => void;
}) {
  return (
    <label>
      {p.nombre}
      <select value={p.valor} onChange={(e) => p.cambia(e.target.value)}>
        <option value="">Todos</option>
        {Object.values(p.opciones).map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

function Ficha({ contacto: c, cierra }: { contacto: Contacto; cierra: () => void }) {
  const [confirma, setConfirma] = useState(false);
  const [error, setError] = useState("");
  const [borrando, inicia] = useTransition();
  const datos = [
    ["Teléfono", c.telefono],
    ["Correo", c.correo],
    ["Contactó por", c.canal],
    ["Llegó desde", c.origen],
    ["Sitio de procedencia", c.procedencia],
    ["Campaña", c.campana],
    ["Tipo de proyecto", c.tipo],
    ["Ciudad", c.ciudad],
    ["Fecha", c.fecha],
  ].filter(([, valor]) => valor);

  const borra = () =>
    inicia(async () => {
      try {
        await borrarContacto(c.id);
        cierra();
      } catch {
        setError("No se pudo borrar. Inténtalo de nuevo.");
      }
    });

  return (
    <>
      <button type="button" className="boton" onClick={cierra}>
        Cerrar
      </button>
      <h2 id="nombre-contacto">{c.nombre}</h2>
      {c.detalles && <p className={estilos.detalles}>{c.detalles}</p>}
      <dl>
        {datos.map(([nombre, valor]) => (
          <div key={nombre}>
            <dt>{nombre}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
      {confirma ? (
        <div className={estilos.confirma}>
          <p>Se borrará para siempre. ¿Continuar?</p>
          <button type="button" className="boton oscuro" disabled={borrando} onClick={borra}>
            {borrando ? "Borrando…" : "Sí, borrar"}
          </button>
          <button type="button" className="boton" onClick={() => setConfirma(false)}>
            Cancelar
          </button>
        </div>
      ) : (
        <button type="button" className="boton" onClick={() => setConfirma(true)}>
          Borrar contacto
        </button>
      )}
      <p role="alert">{error}</p>
    </>
  );
}
