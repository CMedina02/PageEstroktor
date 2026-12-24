import { TIPOS } from "@/modules/contactos/esquema";
import { leeTexto } from "@/modules/contenido/servicio";
import { Cotizar } from "./cotizar/cotizar";
import estilos from "./pie.module.css";
import { BotonWhatsapp } from "./whatsapp";

export async function Pie() {
  /* si la base falla, el pie se muestra sin estos datos en lugar de tirar la página */
  const contacto = await leeTexto("contacto").catch(() => null);

  return (
    <footer className={estilos.pie}>
      <section id="cotizar" aria-labelledby="titulo-cotizar">
        <h2 id="titulo-cotizar">Cuéntanos tu proyecto</h2>
        <Cotizar tipos={TIPOS} />
        <div className={estilos.directo}>
          <h3>O escríbenos directo</h3>
          {contacto && (
            <>
              <a href={`tel:+52${contacto.telefono.replace(/\D/g, "")}`}>{contacto.telefono}</a>
              <a href={`mailto:${contacto.correo}`}>{contacto.correo}</a>
            </>
          )}
          <BotonWhatsapp className="boton sobreOscuro">WhatsApp</BotonWhatsapp>
        </div>
      </section>
      <p className={estilos.final}>© {new Date().getFullYear()} Estroktor</p>
    </footer>
  );
}
