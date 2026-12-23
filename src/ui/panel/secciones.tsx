import type { ReactNode } from "react";
import { leeTexto } from "@/modules/contenido/servicio";
import type { Seccion } from "@/modules/contenido/esquema";
import { CampoFoto } from "./campo-foto";

type Definicion = { nombre: string; detalle: string; campos: () => Promise<ReactNode> };

/** Secciones de la página que se editan desde el panel, con sus campos. */
export const SECCIONES: Record<Seccion, Definicion> = {
  portada: {
    nombre: "Portada",
    detalle: "Título, texto y foto",
    campos: async () => {
      const { titulo, texto, imagen, alt } = await leeTexto("portada");
      return (
        <>
          <div>
            <label>
              Título
              <textarea name="titulo" rows={3} required defaultValue={titulo.join("\n")} />
            </label>
            <small>Un renglón por línea: hasta 3, de 30 caracteres o menos.</small>
          </div>
          <label>
            Texto
            <textarea name="texto" rows={3} required maxLength={160} defaultValue={texto} />
          </label>
          <CampoFoto imagen={imagen} alt={alt} />
        </>
      );
    },
  },
  proceso: {
    nombre: "Etapas de obra",
    detalle: "Diseño, fabricación, montaje y entrega",
    campos: async () => {
      const { rotulo, pasos, imagen, alt } = await leeTexto("proceso");
      return (
        <>
          <label>
            Rótulo
            <input name="rotulo" required maxLength={40} defaultValue={rotulo} />
          </label>
          {pasos.map((paso, i) => (
            <fieldset key={i}>
              <legend>{["Diseño", "Fabricación", "Montaje", "Entrega"][i]}</legend>
              <label>
                Título
                <input name="titulo" required maxLength={40} defaultValue={paso.titulo} />
              </label>
              <label>
                Texto
                <textarea name="texto" rows={2} required maxLength={160} defaultValue={paso.texto} />
              </label>
            </fieldset>
          ))}
          <CampoFoto etiqueta="Foto final" imagen={imagen} alt={alt} />
        </>
      );
    },
  },
  servicios: {
    nombre: "Servicios",
    detalle: "Cinco tarjetas con nombre, texto y foto",
    campos: async () =>
      (await leeTexto("servicios")).map((s, i) => (
        <fieldset key={i}>
          <legend>Servicio {i + 1}</legend>
          <input type="hidden" name="icono" value={s.icono} />
          <label>
            Nombre
            <input name="nombre" required maxLength={50} defaultValue={s.nombre} />
          </label>
          <label>
            Descripción
            <textarea name="texto" rows={2} required maxLength={120} defaultValue={s.texto} />
          </label>
          <CampoFoto imagen={s.imagen} />
        </fieldset>
      )),
  },
  contacto: {
    nombre: "Pie y contacto",
    detalle: "Teléfono y correo que ven los visitantes",
    campos: async () => {
      const { telefono, correo } = await leeTexto("contacto");
      return (
        <>
          <label>
            Teléfono de la oficina
            <input name="telefono" type="tel" required maxLength={20} defaultValue={telefono} />
          </label>
          <label>
            Correo
            <input name="correo" type="email" required maxLength={254} defaultValue={correo} />
          </label>
        </>
      );
    },
  },
  aviso: {
    nombre: "Aviso de privacidad",
    detalle: "Texto legal de la página",
    campos: async () => (
      <div>
        <label>
          Texto
          <textarea
            name="cuerpo"
            rows={24}
            required
            maxLength={20000}
            defaultValue={(await leeTexto("aviso")).cuerpo}
          />
        </label>
        <small>Cambia los datos entre corchetes. Usa ## para subtítulos y - para listas.</small>
      </div>
    ),
  },
};
