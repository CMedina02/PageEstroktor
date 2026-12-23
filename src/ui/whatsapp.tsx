"use client";

import type { ReactNode } from "react";
import { contarClicWhatsapp, continuarWhatsapp } from "@/modules/contactos/acciones";
import { visita } from "@/modules/contactos/visita";
import { AvisoCorto } from "./aviso-corto";
import { Formulario } from "./formulario";
import { Icono } from "./icono";
import estilos from "./whatsapp.module.css";

const ID = "whatsapp";
const ventana = () => document.getElementById(ID) as HTMLDialogElement;

function abre() {
  ventana().showModal();
  void contarClicWhatsapp(location.pathname, visita).catch(() => {}); // si no se cuenta, la persona no se entera
}

export function BotonWhatsapp({ className, children }: { className: string; children: ReactNode }) {
  return (
    <button type="button" className={className} aria-haspopup="dialog" onClick={abre}>
      {children}
    </button>
  );
}

/** Botón flotante y ventana; van una sola vez por página. */
export function Whatsapp() {
  return (
    <>
      <BotonWhatsapp className={estilos.flotante}>
        <Icono nombre="whatsapp" />
        <span className={estilos.oculto}>Escríbenos por WhatsApp</span>
      </BotonWhatsapp>
      <dialog id={ID} className={estilos.ventana} aria-labelledby="titulo-whatsapp">
        <h2 id="titulo-whatsapp">Escríbenos por WhatsApp</h2>
        <Formulario accion={continuarWhatsapp} className={estilos.formulario}>
          <label>
            Nombre
            <input name="nombre" autoComplete="name" required maxLength={120} />
          </label>
          <label>
            Tu número de WhatsApp
            <input name="telefono" type="tel" autoComplete="tel" required minLength={10} maxLength={20} />
          </label>
          <AvisoCorto />
          <div className={estilos.acciones}>
            <button className="boton oscuro">Continuar a WhatsApp</button>
            <button type="button" className="boton" onClick={() => ventana().close()}>
              Cerrar
            </button>
          </div>
        </Formulario>
      </dialog>
    </>
  );
}
