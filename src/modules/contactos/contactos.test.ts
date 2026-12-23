import { describe, expect, test } from "vitest";
import { esquemaCotizacion, esquemaPagina, esquemaVisita, limpiaTelefono } from "./esquema";
import { clasificaOrigen } from "./origen";

describe("clasificaOrigen", () => {
  test.each([
    [null, "sin_dato"],
    [{}, "directo"],
    [{ procedencia: "www.google.com" }, "google"],
    [{ procedencia: "www.google.com.mx" }, "google"],
    [{ procedencia: "google.com.ejemplo.net" }, "otro"],
    [{ procedencia: "nogoogle.com" }, "otro"],
    [{ anuncioGoogle: true }, "google"],
    [{ fuente: "chatgpt", medio: "cpc" }, "chatgpt_ads"],
    [{ fuente: "chatgpt.com", procedencia: "chatgpt.com" }, "otro"],
    [{ fuente: "facebook", procedencia: "www.google.com" }, "otro"],
  ] as const)("%o es %s", (visita, esperado) => {
    expect(clasificaOrigen(visita)).toBe(esperado);
  });
});

test.each([
  ["55 0000 0000", "5500000000"],
  ["+52 (55) 0000-0000", "5500000000"],
  ["+52 1 55 0000 0000", "5500000000"],
  ["5200000000", "5200000000"],
])("limpiaTelefono(%s)", (valor, esperado) => {
  expect(limpiaTelefono(valor)).toBe(esperado);
});

test("la cotización exige nombre y teléfono, y acepta vacíos los opcionales", () => {
  const datos = { nombre: " Ana ", telefono: "5500000000", tipo: "Puente", ciudad: "", detalles: " " };
  expect(esquemaCotizacion.parse(datos)).toEqual({ ...datos, nombre: "Ana", ciudad: null, detalles: null });
  expect(esquemaCotizacion.safeParse({ ...datos, nombre: "  " }).success).toBe(false);
  expect(esquemaCotizacion.safeParse({ ...datos, telefono: "abcdefghij" }).success).toBe(false);
  expect(esquemaCotizacion.safeParse({ ...datos, tipo: "Inventado" }).success).toBe(false);
});

test("los datos raros de la visita se descartan sin fallar", () => {
  expect(esquemaVisita.parse("texto")).toBeNull();
  expect(esquemaVisita.parse({ fuente: "x".repeat(500), medio: 3 })).toEqual({});
  expect(esquemaPagina.parse("/blog/una-nota")).toBe("/blog/una-nota");
  expect(esquemaPagina.parse("//otro sitio?x=1")).toBe("/");
});
