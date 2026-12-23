import type { Metadata } from "next";
import Link from "next/link";
import { diaMexico, fechaHora, inicioDeMes } from "@/lib/fechas";
import { leeAjuste } from "@/modules/ajustes/servicio";
import { actualizarAnuncios } from "@/modules/anuncios/acciones";
import { hayClave } from "@/modules/anuncios/api";
import { calcula, type Resultados } from "@/modules/anuncios/calculos";
import { cifrasDelMes, FALLAS } from "@/modules/anuncios/servicio";
import { listaContactos, PERIODOS } from "@/modules/contactos/consultas";
import { NOMBRE_ORIGEN } from "@/modules/contactos/origen";
import { exigeUsuario } from "@/modules/usuarios/sesion";
import anuncios from "@/ui/panel/anuncios.module.css";
import { Barras } from "@/ui/panel/barras";
import { ListaContactos } from "@/ui/panel/lista-contactos";
import estilos from "@/ui/panel/panel.module.css";
import { Revisar } from "@/ui/panel/revisar";

export const metadata: Metadata = { title: "ChatGPT Ads" };

const MESES = ["mes", "anterior"] as const;
const numero = (n: number) => n.toLocaleString("es-MX");
const porcentaje = (n: number | null) =>
  n === null ? "Sin dato" : n.toLocaleString("es-MX", { style: "percent", minimumFractionDigits: 2 });

export default async function Anuncios({ searchParams }: PageProps<"/panel/anuncios">) {
  await exigeUsuario();
  const periodo = (await searchParams).periodo === "anterior" ? "anterior" : "mes";
  const meses = periodo === "mes" ? 0 : -1;
  const ahora = new Date();
  const [todos, cifras, lectura] = await Promise.all([
    listaContactos(periodo, ahora),
    cifrasDelMes(meses, ahora),
    leeAjuste("anuncios"),
  ]);
  const contactos = todos.filter((c) => c.origen === NOMBRE_ORIGEN.chatgpt_ads);
  const ultimo = periodo === "mes" ? ahora : new Date(inicioDeMes(ahora).getTime() - 1);
  const { total, campanas, semanas, sinCampana } = calcula(
    cifras,
    contactos,
    Number(diaMexico(ultimo).slice(8)),
  );

  const moneda = lectura?.moneda;
  const dinero = (n: number | null) =>
    n === null || !moneda
      ? "Sin dato"
      : n.toLocaleString("es-MX", { style: "currency", currency: moneda, currencyDisplay: "narrowSymbol" });
  const costoContacto = (r: Resultados) => (r.contactos ? dinero(r.costoContacto) : "Sin contactos");
  const estado = !hayClave()
    ? "Falta conectar Ads Manager."
    : lectura?.falla
      ? FALLAS[lectura.falla]
      : lectura?.fecha
        ? `Actualizado: ${fechaHora(new Date(lectura.fecha))}`
        : "Las cifras aún no se han consultado.";
  const columnas: [string, (r: Resultados) => string][] = [
    ["Impresiones", (r) => numero(r.impresiones)],
    ["Clics", (r) => numero(r.clics)],
    ["CTR", (r) => porcentaje(r.ctr)],
    ["Gasto", (r) => dinero(r.gasto)],
    ["Costo por clic", (r) => dinero(r.costoClic)],
    ["Contactos", (r) => numero(r.contactos)],
    ["Costo por contacto", costoContacto],
  ];

  return (
    <>
      <header className={estilos.cabecera}>
        <h1>ChatGPT Ads</h1>
        <Revisar accion={actualizarAnuncios} estado={estado} texto="Actualizar" />
      </header>
      <nav className={estilos.pestanas} aria-label="Periodo">
        {MESES.map((clave) => (
          <Link key={clave} href={`?periodo=${clave}`} aria-current={clave === periodo ? "page" : undefined}>
            {PERIODOS[clave]}
          </Link>
        ))}
      </nav>
      <dl className={`ficha ${estilos.tinta} ${anuncios.totales}`}>
        {[
          [moneda ? `Gasto (${moneda})` : "Gasto", dinero(total.gasto)],
          ["Impresiones", moneda ? numero(total.impresiones) : "Sin dato"],
          ["Clics", moneda ? numero(total.clics) : "Sin dato"],
          ["Contactos", numero(total.contactos)],
          ["Costo por contacto", costoContacto(total)],
        ].map(([nombre, valor]) => (
          <div key={nombre}>
            <dt>{nombre}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
      {campanas.length > 0 && (
        <>
          <h2 className={estilos.subtitulo}>Por campaña</h2>
          <div className={`ficha ${anuncios.bloque}`}>
            <table className={anuncios.tabla}>
              <thead>
                <tr>
                  <th scope="col">Campaña</th>
                  {columnas.map(([nombre]) => (
                    <th key={nombre} scope="col">
                      {nombre}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {campanas.map((c) => (
                  <tr key={c.id}>
                    <th scope="row">{c.nombre}</th>
                    {columnas.map(([nombre, valor]) => (
                      <td key={nombre} data-nombre={nombre}>
                        {valor(c)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {sinCampana > 0 && (
              <p className={anuncios.nota}>
                {sinCampana === 1
                  ? "1 contacto llegó de un anuncio sin campaña identificada."
                  : `${sinCampana} contactos llegaron de anuncios sin campaña identificada.`}
              </p>
            )}
          </div>
          <div className={anuncios.bloque}>
            <Barras titulo="Clics por semana" datos={semanas} />
          </div>
        </>
      )}
      <h2 className={estilos.subtitulo}>Contactos que llegaron</h2>
      <ListaContactos
        key={periodo}
        contactos={contactos}
        vacio="Aún no llega ningún contacto desde un anuncio."
      />
      <p className={anuncios.nota}>
        Impresiones, clics y gasto vienen de Ads Manager; los contactos, de esta página. Las cifras de los
        últimos días pueden cambiar.
      </p>
    </>
  );
}
