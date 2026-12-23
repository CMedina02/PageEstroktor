import { expect, test } from "vitest";
import { esquemaAjustes, INICIALES } from "@/modules/ajustes/esquema";
import { clasifica, esAutomatico } from "./clasifica";
import { htmlATexto, limpiaTexto } from "./texto";

const bandeja = (asunto: string, texto = "", automatico = false) =>
  clasifica({ asunto, texto, automatico }, INICIALES.palabras).bandeja;

test("las palabras iniciales son válidas", () => {
  expect(esquemaAjustes.palabras.parse(INICIALES.palabras)).toEqual(INICIALES.palabras);
});

test.each([
  ["Cotización de nave industrial", "", "cotizacion"],
  ["Hola", "Quiero COTIZAR unas ESTRUCTURAS METALICAS para mi negocio", "cotizacion"],
  ["RFQ", "We need a quote for steel. Puentes peatonales", "cotizacion"],
  ["Me pueden cotizarme", "tres bodegas, por favor", "cotizacion"],
  ["Presupuesto", "para arcotechos; mandar factura después", "revisar"],
  ["Información sobre un domo", "", "revisar"],
  ["¿Qué precio tiene?", "", "revisar"],
  ["Quisiera hablar con ventas", "", "revisar"],
  ["Factura del mes", "Adjunto CFDI", "descartado"],
  ["Vacante de soldador", "Envío mi currículum", "descartado"],
  /* palabras parecidas que no deben coincidir */
  ["Forbidden", "domótica y puentear", "revisar"],
])("%s %s: %s", (asunto, texto, esperada) => {
  expect(bandeja(asunto, texto)).toBe(esperada);
});

test("un envío masivo se descarta aunque hable de cotizaciones", () => {
  expect(bandeja("Cotización de nave industrial", "", true)).toBe("descartado");
});

test("explica el motivo", () => {
  const { motivo } = clasifica(
    { asunto: "Cotización", texto: "nave industrial", automatico: false },
    INICIALES.palabras,
  );
  expect(motivo).toBe("Tiene intención («cotiz») y producto («nave industrial»).");
});

test("reconoce remitentes automáticos", () => {
  expect(esAutomatico("no-reply@example.com", "")).toBe(true);
  expect(esAutomatico("ana@example.com", "List-Unsubscribe: <x>")).toBe(true);
  expect(esAutomatico("ana@example.com", "Auto-Submitted: auto-replied")).toBe(true);
  expect(esAutomatico("ana@example.com", "Auto-Submitted: no\r\nPrecedence: normal")).toBe(false);
  expect(esAutomatico("norma@example.com", "")).toBe(false);
});

test("convierte HTML en texto y no conserva etiquetas", () => {
  const html =
    "<head><style>p{}</style></head><p>Cotizaci&oacute;n &amp; <b>nave</b></p><script>alert(1)</script>&#241;<img src=x onerror=a>";
  expect(htmlATexto(html).trim()).toBe("Cotización & nave\nñ");
});

test("el HTML mal formado no detiene la lectura", () => {
  const inicio = Date.now();
  for (const pedazo of ["<style ", "<!--", "<", "&#", "<a <b"]) htmlATexto(pedazo.repeat(12_000));
  limpiaTexto("el \n".repeat(16_000), "x");
  expect(Date.now() - inicio).toBeLessThan(1000);
});

test("quita la conversación anterior, salvo en reenvíos", () => {
  const respuesta =
    "Gracias.\n\nEl lun, 4 ene 2027 a las 10:00, Ventas (<ventas@example.com>)\nescribió:\n> Cotización de nave industrial";
  expect(limpiaTexto(respuesta, "Re: hola")).toBe("Gracias.");
  expect(limpiaTexto(respuesta, "Fwd: hola")).toContain("Cotización de nave industrial");
  expect(limpiaTexto("Va\nDe: Ana\nEnviado: lunes\nnave", "RE: x")).toBe("Va");
});
