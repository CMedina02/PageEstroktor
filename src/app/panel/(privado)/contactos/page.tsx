import type { Metadata } from "next";
import Link from "next/link";
import { leePeriodo, listaContactos, PERIODOS } from "@/modules/contactos/consultas";
import { NOMBRE_CANAL, NOMBRE_ORIGEN } from "@/modules/contactos/origen";
import { exigeUsuario } from "@/modules/usuarios/sesion";
import { Barras } from "@/ui/panel/barras";
import { ListaContactos } from "@/ui/panel/lista-contactos";
import estilos from "@/ui/panel/panel.module.css";

export const metadata: Metadata = { title: "Contactos" };

export default async function Contactos({ searchParams }: PageProps<"/panel/contactos">) {
  await exigeUsuario();
  const periodo = leePeriodo((await searchParams).periodo);
  const contactos = await listaContactos(periodo);
  const cuenta = (campo: "canal" | "origen", nombres: Record<string, string>) =>
    Object.values(nombres).map((n) => [n, contactos.filter((c) => c[campo] === n).length] as const);

  return (
    <>
      <header className={estilos.cabecera}>
        <h1>Contactos</h1>
        <a className="boton" href={`/panel/contactos/exportar?periodo=${periodo}`} download>
          Exportar
        </a>
      </header>
      <nav className={estilos.pestanas} aria-label="Periodo">
        {Object.entries(PERIODOS).map(([clave, nombre]) => (
          <Link key={clave} href={`?periodo=${clave}`} aria-current={clave === periodo ? "page" : undefined}>
            {nombre}
          </Link>
        ))}
      </nav>
      <div className={estilos.dos}>
        <Barras titulo="Cómo nos contactaron" datos={cuenta("canal", NOMBRE_CANAL)} />
        <Barras titulo="Cómo nos encontraron" datos={cuenta("origen", NOMBRE_ORIGEN)} />
      </div>
      <ListaContactos
        key={periodo}
        contactos={contactos}
        vacio="No hay contactos en este periodo."
        conFiltros
      />
    </>
  );
}
