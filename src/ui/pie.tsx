import Link from "next/link";
import { pedirCotizacion } from "@/modules/contactos/acciones";
import { TIPOS } from "@/modules/contactos/esquema";
import { leeTexto } from "@/modules/contenido/servicio";
import { AvisoCorto } from "./aviso-corto";
import { Formulario } from "./formulario";
import { Icono } from "./icono";
import estilos from "./pie.module.css";
import { BotonWhatsapp } from "./whatsapp";

export async function Pie() {
  /* si la base falla, el pie se muestra sin estos datos en lugar de tirar la página */
  const contacto = await leeTexto("contacto").catch(() => null);

  return (
    <footer className={estilos.pie}>
      <section id="cotizar" aria-labelledby="titulo-cotizar">
        <header className="titulo">
          <Icono nombre="correo" placa />
          <h2 id="titulo-cotizar">Cuéntanos tu proyecto</h2>
        </header>
        <div className={estilos.contacto}>
          <Formulario accion={pedirCotizacion} className={`ficha ${estilos.formulario}`}>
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
                {TIPOS.map((tipo) => (
                  <option key={tipo}>{tipo}</option>
                ))}
              </select>
            </label>
            <label>
              Ciudad de la obra
              <input name="ciudad" autoComplete="address-level2" maxLength={120} />
            </label>
            <label>
              Detalles (opcional)
              <textarea name="detalles" rows={3} maxLength={2000} />
            </label>
            <AvisoCorto />
            <button className="boton oscuro">Pedir cotización</button>
          </Formulario>
          <div className={`ficha ${estilos.datos}`}>
            <h3>O escríbenos directo</h3>
            {contacto && (
              <>
                <p>
                  Oficina
                  <br />
                  <a href={`tel:+52${contacto.telefono.replace(/\D/g, "")}`}>{contacto.telefono}</a>
                </p>
                <p>
                  Correo
                  <br />
                  <a href={`mailto:${contacto.correo}`}>{contacto.correo}</a>
                </p>
              </>
            )}
            <BotonWhatsapp className="boton sobreOscuro">WhatsApp</BotonWhatsapp>
          </div>
        </div>
      </section>
      <p className={estilos.legal}>
        © {new Date().getFullYear()} Estroktor. <Link href="/aviso-de-privacidad">Aviso de privacidad</Link>
      </p>
    </footer>
  );
}
