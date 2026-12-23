import type { Metadata } from "next";
import Link from "next/link";
import { fechaHora } from "@/lib/fechas";
import { leeAjuste } from "@/modules/ajustes/servicio";
import { revisarBuzon } from "@/modules/correo/acciones";
import { BANDEJAS, FALLAS, NOMBRE_BANDEJA, type Bandeja } from "@/modules/correo/bandejas";
import { hayBuzon } from "@/modules/correo/buzon";
import { cuentaBandejas, listaCorreos, POR_PAGINA } from "@/modules/correo/servicio";
import { exigeUsuario } from "@/modules/usuarios/sesion";
import { ListaCorreos } from "@/ui/panel/lista-correos";
import estilos from "@/ui/panel/panel.module.css";
import { Revisar } from "@/ui/panel/revisar";

export const metadata: Metadata = { title: "Correo" };

async function estadoDelBuzon() {
  if (!hayBuzon()) return "Aún no hay un buzón configurado.";
  const lectura = await leeAjuste("lectura");
  if (!lectura) return "El buzón aún no se ha revisado.";
  return lectura.falla ? FALLAS[lectura.falla] : `Última revisión: ${fechaHora(new Date(lectura.fecha))}`;
}

export default async function Correo({ searchParams }: PageProps<"/panel/correo">) {
  await exigeUsuario();
  const { bandeja: pedida, pagina: numero } = await searchParams;
  const bandeja: Bandeja = BANDEJAS.find((b) => b === pedida) ?? "cotizacion";
  const totales = await cuentaBandejas();
  const paginas = Math.max(1, Math.ceil(totales[bandeja] / POR_PAGINA));
  const pagina = Math.min(paginas, Math.max(1, Math.trunc(Number(numero)) || 1));
  const [correos, estado] = await Promise.all([listaCorreos(bandeja, pagina), estadoDelBuzon()]);

  return (
    <>
      <header className={estilos.cabecera}>
        <h1>Correo</h1>
        <Revisar accion={revisarBuzon} estado={estado} texto="Revisar ahora" />
      </header>
      <nav className={estilos.pestanas} aria-label="Bandeja">
        {BANDEJAS.map((b) => (
          <Link key={b} href={`?bandeja=${b}`} aria-current={b === bandeja ? "page" : undefined}>
            {NOMBRE_BANDEJA[b]} ({totales[b]})
          </Link>
        ))}
      </nav>
      <ListaCorreos
        key={bandeja}
        bandeja={bandeja}
        correos={correos.map(({ id, nombre, correo, asunto, texto, motivo, recibidoEn }) => ({
          id,
          nombre,
          correo,
          asunto,
          texto,
          motivo,
          dia: fechaHora(recibidoEn),
        }))}
      />
      {paginas > 1 && (
        <nav className={estilos.paginas} aria-label="Páginas">
          {pagina > 1 && <Link href={`?bandeja=${bandeja}&pagina=${pagina - 1}`}>Más recientes</Link>}
          <span>
            Página {pagina} de {paginas}
          </span>
          {pagina < paginas && <Link href={`?bandeja=${bandeja}&pagina=${pagina + 1}`}>Más antiguos</Link>}
        </nav>
      )}
    </>
  );
}
