import { diaMexico } from "@/lib/fechas";
import { leePeriodo, listaContactos } from "@/modules/contactos/consultas";
import { aCsv } from "@/modules/contactos/csv";
import { exigeUsuario } from "@/modules/usuarios/sesion";

export async function GET(peticion: Request) {
  await exigeUsuario();
  const periodo = leePeriodo(new URL(peticion.url).searchParams.get("periodo"));
  return new Response(aCsv(await listaContactos(periodo)), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="contactos-${periodo}-${diaMexico(new Date())}.csv"`,
    },
  });
}
