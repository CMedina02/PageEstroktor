import type { Metadata } from "next";
import { guardarPalabras, guardarWhatsapp } from "@/modules/ajustes/acciones";
import type { Palabras } from "@/modules/ajustes/esquema";
import { leeAjuste } from "@/modules/ajustes/servicio";
import { exigeUsuario } from "@/modules/usuarios/sesion";
import { Editor } from "@/ui/panel/editor";
import estilos from "@/ui/panel/panel.module.css";

export const metadata: Metadata = { title: "Ajustes" };

const GRUPOS: [keyof Palabras, string, string][] = [
  ["intencion", "Intención", "La persona quiere comprar o pedir precio."],
  ["producto", "Producto", "Lo que fabrica o instala Estroktor."],
  ["exclusion", "Exclusión", "Correos que no son de clientes."],
];

export default async function Ajustes() {
  await exigeUsuario();
  const [palabras, { numero }] = await Promise.all([leeAjuste("palabras"), leeAjuste("whatsapp")]);

  return (
    <>
      <header className={estilos.cabecera}>
        <h1>Ajustes</h1>
      </header>
      <div className={estilos.ajustes}>
        <Editor accion={guardarPalabras}>
          <h2>Palabras que clasifican el correo</h2>
          <p>
            Un correo con intención y producto es una cotización. Con uno solo queda por revisar. Escribe una
            palabra o frase por renglón; no importan acentos, mayúsculas ni plurales. Con * al final acepta
            cualquier terminación: cotiz* incluye cotizar y cotización.
          </p>
          <div className={estilos.grupos}>
            {GRUPOS.map(([grupo, nombre, ayuda]) => (
              <div key={grupo}>
                <label>
                  {nombre}
                  <textarea
                    name={grupo}
                    rows={12}
                    spellCheck={false}
                    aria-describedby={`ayuda-${grupo}`}
                    defaultValue={palabras[grupo].join("\n")}
                  />
                </label>
                <small id={`ayuda-${grupo}`}>{ayuda}</small>
              </div>
            ))}
          </div>
        </Editor>
        <Editor accion={guardarWhatsapp}>
          <h2>WhatsApp</h2>
          <div>
            <label>
              Número que recibe los mensajes
              <input
                name="numero"
                type="tel"
                maxLength={25}
                aria-describedby="ayuda-numero"
                defaultValue={numero}
              />
            </label>
            <small id="ayuda-numero">
              10 dígitos, o con clave de país si no es de México. Vacío: se guardan los datos y no se abre
              WhatsApp.
            </small>
          </div>
        </Editor>
      </div>
    </>
  );
}
