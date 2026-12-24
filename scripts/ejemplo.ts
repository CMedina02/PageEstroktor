/* Llena la base local con contactos, correos y anuncios inventados: npm run ejemplo. Para quitarlos: npm run ejemplo -- borrar */
import { existsSync } from "node:fs";
import { eq, like, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { diaMexico, inicioDeMes } from "@/lib/fechas";
import { INICIALES } from "@/modules/ajustes/esquema";
import { guardaAjuste } from "@/modules/ajustes/servicio";
import { ajustes } from "@/modules/ajustes/tablas";
import { guardaCifras } from "@/modules/anuncios/servicio";
import { campanas } from "@/modules/anuncios/tablas";
import { clicsWhatsapp, contactos } from "@/modules/contactos/tablas";
import { guardaCorreo } from "@/modules/correo/servicio";
import { correos } from "@/modules/correo/tablas";

if (existsSync(".env")) process.loadEnvFile(".env");
/* en una base remota hay que pedirlo a propósito: solo para demostraciones */
if (!["127.0.0.1", "localhost"].includes(process.env.DB_HOST ?? "") && process.env.DEMOSTRACION !== "si") {
  console.error("Solo se permite en la base local.");
  process.exit(1);
}

const PAGINA = "/ejemplo";
const hace = (dias: number) => new Date(Date.now() - dias * 24 * 60 * 60_000);
type Fila = typeof contactos.$inferInsert;
const contacto = (
  letra: string,
  dias: number,
  canal: Fila["canal"],
  origen: Fila["origen"],
  extra: Partial<Fila>,
) => ({
  nombre: `Cliente de ejemplo ${letra}`,
  telefono: canal === "correo" ? null : `55000000${String(dias).padStart(2, "0")}`,
  correo: canal === "correo" ? "cliente@example.com" : null,
  canal,
  origen,
  creadoEn: hace(dias),
  ...extra,
});

await db().delete(correos).where(like(correos.correo, "%@example.com"));
await db().delete(contactos).where(like(contactos.nombre, "Cliente de ejemplo %"));
await db()
  .delete(clicsWhatsapp)
  .where(sql`${clicsWhatsapp.pagina} = ${PAGINA}`);
await db().delete(campanas).where(like(campanas.id, "ejemplo-%"));
await db().delete(ajustes).where(eq(ajustes.clave, "anuncios"));
if (process.argv[2] !== "borrar") {
  await db()
    .insert(contactos)
    .values([
      contacto("A", 0, "whatsapp", "google", { procedencia: "www.google.com" }),
      contacto("B", 1, "whatsapp", "chatgpt_ads", { campana: "ejemplo-naves" }),
      contacto("C", 2, "formulario", "directo", { tipo: "Puente", ciudad: "Ciudad de ejemplo" }),
      contacto("E", 6, "formulario", "chatgpt_ads", {
        tipo: "Arcotecho o cubierta",
        campana: "ejemplo-techos",
      }),
      contacto("F", 9, "formulario", "otro", { tipo: "Otro", procedencia: "www.facebook.com" }),
      contacto("G", 40, "whatsapp", "google", {}),
      contacto("H", 45, "formulario", "google", { tipo: "Parapeto", detalles: "Parapeto para una calzada." }),
    ]);
  await db()
    .insert(clicsWhatsapp)
    .values({ dia: diaMexico(new Date()), pagina: PAGINA, origen: "directo", total: 6 });
  const inicio = inicioDeMes(new Date(), -1);
  const dias = Math.floor((Date.now() - inicio.getTime()) / (24 * 60 * 60_000)) + 1;
  await guardaCifras(
    diaMexico(inicio),
    Array.from({ length: dias }, (_, i) =>
      diaMexico(new Date(inicio.getTime() + i * 24 * 60 * 60_000)),
    ).flatMap((dia, i) => [
      {
        dia,
        campanaId: "ejemplo-naves",
        nombre: "Naves industriales (ejemplo)",
        impresiones: 180 + ((i * 37) % 90),
        clics: 2 + (i % 4),
        gasto: 42.5 + (i % 5) * 6,
      },
      {
        dia,
        campanaId: "ejemplo-techos",
        nombre: "Arcotechos y cubiertas (ejemplo)",
        impresiones: 90 + ((i * 23) % 60),
        clics: 1 + (i % 3),
        gasto: 21 + (i % 4) * 5,
      },
    ]),
  );
  await guardaAjuste("anuncios", { moneda: "MXN", fecha: new Date().toISOString(), falla: null });
  /* pasan por el clasificador, igual que los reales */
  const ejemplos = [
    [
      "Cliente de ejemplo D",
      "Cotización de nave industrial",
      "Buen día. Necesito una nave de 20 por 40 metros.",
      4,
    ],
    ["Cliente de ejemplo I", "Techado para cancha", "¿Me pueden dar presupuesto de un arcotecho?", 2],
    ["Persona de ejemplo J", "Información sobre un domo", "Quisiera saber si trabajan en mi ciudad.", 1],
    ["Persona de ejemplo K", "Una duda", "¿En qué horario atienden?", 3],
    ["Remitente de ejemplo L", "Factura del mes", "Se adjunta el CFDI.", 5],
  ] as const;
  for (const [i, [nombre, asunto, texto, dias]] of ejemplos.entries()) {
    await guardaCorreo(
      {
        idMensaje: `ejemplo-${i}`,
        nombre,
        correo: `ejemplo${i}@example.com`,
        asunto,
        texto,
        encabezados: "",
        recibidoEn: hace(dias),
      },
      INICIALES.palabras,
    );
  }
}
console.log("Listo.");
process.exit(0);
