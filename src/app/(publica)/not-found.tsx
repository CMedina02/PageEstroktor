import Link from "next/link";
import pagina from "./page.module.css";

export default function NoEncontrada() {
  return (
    <div className={`${pagina.malla} ${pagina.interior}`}>
      <section className={pagina.mensaje}>
        <h1>No encontramos esta página</h1>
        <p>Puede que la dirección haya cambiado.</p>
        <Link className="boton oscuro" href="/">
          Ir al inicio
        </Link>
      </section>
    </div>
  );
}
