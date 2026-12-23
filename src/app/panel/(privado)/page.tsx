import type { Metadata } from "next";
import Link from "next/link";
import { ZONA } from "@/lib/fechas";
import { clicsDelMes, listaContactos } from "@/modules/contactos/consultas";
import { NOMBRE_CANAL, NOMBRE_ORIGEN } from "@/modules/contactos/origen";
import { cuentaBandejas } from "@/modules/correo/servicio";
import { exigeUsuario } from "@/modules/usuarios/sesion";
import { Icono } from "@/ui/icono";
import { ListaContactos } from "@/ui/panel/lista-contactos";
import estilos from "@/ui/panel/panel.module.css";

export const metadata: Metadata = { title: "Resumen del panel" };

const plural = (n: number, uno: string, varios: string) => (n === 1 ? uno : varios);

export default async function Resumen() {
  await exigeUsuario();
  const [contactos, clics, { revisar }] = await Promise.all([
    listaContactos("mes"),
    clicsDelMes(),
    cuentaBandejas(),
  ]);
  const whatsapp = contactos.filter((c) => c.canal === NOMBRE_CANAL.whatsapp);
  const correos = contactos.filter((c) => c.canal === NOMBRE_CANAL.correo).length;
  const anuncios = contactos.filter((c) => c.origen === NOMBRE_ORIGEN.chatgpt_ads).length;
  const mes = new Date().toLocaleDateString("es-MX", { timeZone: ZONA, month: "long" });

  return (
    <>
      <header className={estilos.cabecera}>
        <h1>Resumen de {mes}</h1>
      </header>
      <div className={estilos.tarjetas}>
        <article className={`ficha ${estilos.tinta}`}>
          <Icono nombre="whatsapp" placa />
          <h2>WhatsApp</h2>
          <p className={estilos.numero}>{whatsapp.length}</p>
          <p>
            {plural(whatsapp.length, "persona dejó", "personas dejaron")} sus datos. La ventana se abrió{" "}
            {clics} {plural(clics, "vez", "veces")}.
          </p>
          <ul className={estilos.quienes}>
            {whatsapp.slice(0, 3).map((c) => (
              <li key={c.id}>
                <strong>{c.nombre}</strong>
                <span>{c.telefono}</span>
              </li>
            ))}
          </ul>
        </article>
        <article className="ficha">
          <Icono nombre="correo" placa />
          <h2>Correo</h2>
          <p className={estilos.numero}>{correos}</p>
          <p>{plural(correos, "persona pidió", "personas pidieron")} cotización</p>
          <p>
            <Link href="/panel/correo?bandeja=revisar">
              {revisar} {plural(revisar, "correo", "correos")} por revisar
            </Link>
          </p>
        </article>
        <article className="ficha">
          <Icono nombre="anuncio" placa />
          <h2>ChatGPT Ads</h2>
          <p className={estilos.numero}>{anuncios}</p>
          <p>{plural(anuncios, "contacto llegó", "contactos llegaron")} desde un anuncio</p>
          <p>
            <Link href="/panel/anuncios">Ver resultados</Link>
          </p>
        </article>
      </div>
      <h2 className={estilos.subtitulo}>Últimos contactos</h2>
      <ListaContactos contactos={contactos.slice(0, 4)} vacio="Aún no hay contactos este mes." />
      <p className={estilos.mas}>
        <Link href="/panel/contactos">Ver todos los contactos</Link>
      </p>
    </>
  );
}
