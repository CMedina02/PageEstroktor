"use client";

import pagina from "./page.module.css";

export default function Falla() {
  return (
    <div className={`${pagina.malla} ${pagina.interior}`}>
      <section className={pagina.mensaje}>
        <h1>No pudimos cargar la página</h1>
        <p>Vuelve a intentarlo en unos minutos.</p>
        <button type="button" className="boton oscuro" onClick={() => location.reload()}>
          Reintentar
        </button>
      </section>
    </div>
  );
}
