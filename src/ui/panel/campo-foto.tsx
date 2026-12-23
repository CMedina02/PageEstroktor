"use client";

import { useRef, useState } from "react";
import estilos from "./contenido.module.css";

const PESO_MAXIMO = 12 * 1024 * 1024;

type Props = {
  etiqueta?: string;
  imagen: string | null;
  /** Descripción de la foto; sin ella no se pide. */
  alt?: string;
};

/** Sube la foto al elegirla; se usa hasta que se guarda el formulario. */
export function CampoFoto({ etiqueta = "Foto", imagen, alt }: Props) {
  const [ruta, setRuta] = useState(imagen);
  const [aviso, setAviso] = useState("");
  const oculto = useRef<HTMLInputElement>(null);

  const cambia = (nueva: string | null) => {
    setRuta(nueva);
    /* un campo oculto no avisa al formulario que cambió */
    oculto.current?.dispatchEvent(new Event("input", { bubbles: true }));
  };

  async function sube(archivo: File | undefined) {
    if (!archivo) return;
    if (archivo.size > PESO_MAXIMO) return setAviso("La foto pesa más de 12 MB. Usa una más ligera.");
    setAviso("Subiendo la foto…");
    try {
      const respuesta = await fetch("/panel/contenido/fotos", { method: "POST", body: archivo });
      const { ruta: nueva, error } = (await respuesta.json()) as { ruta?: string; error?: string };
      if (!nueva) return setAviso(error ?? "No se pudo subir la foto.");
      cambia(nueva);
      setAviso("Foto lista.");
    } catch {
      setAviso("No se pudo subir la foto. Revisa tu conexión.");
    }
  }

  return (
    <div className={estilos.campoFoto}>
      {/* eslint-disable-next-line @next/next/no-img-element -- vista previa privada, sin optimizar */}
      {ruta ? <img src={`/medios/${ruta}`} alt="Foto actual" /> : <p>Sin foto</p>}
      <div>
        <label>
          {etiqueta}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={(e) => {
              void sube(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
        <input ref={oculto} type="hidden" name="imagen" value={ruta ?? ""} />
        {alt !== undefined && (
          <label>
            Qué se ve en la foto
            <input
              name="alt"
              defaultValue={alt}
              maxLength={160}
              placeholder="Para lectores de pantalla y buscadores"
            />
          </label>
        )}
        {ruta && (
          <button type="button" className="boton" onClick={() => cambia(null)}>
            Quitar foto
          </button>
        )}
        <p role="status">{aviso}</p>
      </div>
    </div>
  );
}
