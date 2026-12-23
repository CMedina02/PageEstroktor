/* Llena la base local con contactos inventados: npm run ejemplo. Para quitarlos: npm run ejemplo -- borrar */
import { existsSync } from "node:fs";
import { like, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { diaMexico } from "@/lib/fechas";
import { clicsWhatsapp, contactos } from "@/modules/contactos/tablas";

if (existsSync(".env")) process.loadEnvFile(".env");
if (!["127.0.0.1", "localhost"].includes(process.env.DB_HOST ?? "")) {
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

await db().delete(contactos).where(like(contactos.nombre, "Cliente de ejemplo %"));
await db()
  .delete(clicsWhatsapp)
  .where(sql`${clicsWhatsapp.pagina} = ${PAGINA}`);
if (process.argv[2] !== "borrar") {
  await db()
    .insert(contactos)
    .values([
      contacto("A", 0, "whatsapp", "google", { procedencia: "www.google.com" }),
      contacto("B", 1, "whatsapp", "chatgpt_ads", { campana: "naves-industriales" }),
      contacto("C", 2, "formulario", "directo", { tipo: "Puente", ciudad: "Ciudad de ejemplo" }),
      contacto("D", 4, "correo", "sin_dato", { detalles: "Cotización de nave industrial" }),
      contacto("E", 6, "formulario", "chatgpt_ads", { tipo: "Arcotecho o cubierta", campana: "arcotechos" }),
      contacto("F", 9, "formulario", "otro", { tipo: "Otro", procedencia: "www.facebook.com" }),
      contacto("G", 40, "whatsapp", "google", {}),
      contacto("H", 45, "formulario", "google", { tipo: "Parapeto", detalles: "Parapeto para una calzada." }),
    ]);
  await db()
    .insert(clicsWhatsapp)
    .values({ dia: diaMexico(new Date()), pagina: PAGINA, origen: "directo", total: 6 });
}
console.log("Listo.");
process.exit(0);
