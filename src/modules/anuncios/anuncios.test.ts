import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ClaveRechazada, leeCifras } from "./api";
import { calcula } from "./calculos";

const cifra = (dia: string, campanaId: string, impresiones: number, clics: number, gasto: number) => ({
  dia,
  campanaId,
  nombre: campanaId.toUpperCase(),
  impresiones,
  clics,
  gasto,
});

test("suma por campaña, por semana y en total", () => {
  const { total, campanas, semanas, sinCampana } = calcula(
    [
      cifra("2027-01-01", "a", 100, 4, 40),
      cifra("2027-01-08", "a", 100, 6, 60),
      cifra("2027-01-08", "b", 50, 0, 0),
    ],
    [{ campanaId: "a" }, { campanaId: "a" }, { campanaId: null }, { campanaId: "otra" }],
    10,
  );
  expect(total).toEqual({
    impresiones: 250,
    clics: 10,
    gasto: 100,
    contactos: 4,
    ctr: 0.04,
    costoClic: 10,
    costoContacto: 25,
  });
  expect(campanas.map((c) => [c.nombre, c.contactos, c.costoContacto])).toEqual([
    ["A", 2, 50],
    ["B", 0, null],
  ]);
  expect(campanas[1]).toMatchObject({ ctr: 0, costoClic: null });
  expect(semanas).toEqual([
    ["1 al 7", 4],
    ["8 al 10", 6],
  ]);
  expect(sinCampana).toBe(2);
});

test("la última semana llega al fin de mes y sin datos no divide entre cero", () => {
  const { total, semanas } = calcula([], [], 31);
  expect(semanas.at(-1)).toEqual(["22 al 31", 0]);
  expect(total).toMatchObject({ ctr: null, costoClic: null, costoContacto: null });
});

const fila = {
  readable_time: "2027-01-02",
  campaign_id: "a",
  campaign_name: "A",
  impressions: 5,
  clicks: 1,
  spend: 1.5,
};
const responde = (...cuerpos: [number, unknown][]) => {
  const falso = vi.fn<typeof fetch>();
  for (const [status, cuerpo] of cuerpos) falso.mockResolvedValueOnce(Response.json(cuerpo, { status }));
  vi.stubGlobal("fetch", falso);
  return falso;
};
beforeEach(() => vi.stubEnv("ADS_CLAVE", "clave-de-prueba"));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

test("lee todas las páginas y usa el día de la cuenta", async () => {
  const falso = responde(
    [200, { currency_code: "MXN", timezone: "America/Los_Angeles" }],
    [200, { data: [fila], has_more: true, last_id: "x1" }],
    [200, { data: [{ ...fila, campaign_name: null, spend: null }], has_more: false }],
  );
  const { moneda, cifras } = await leeCifras("2027-01-01", new Date("2027-01-03T03:00:00Z"));
  expect(moneda).toBe("MXN");
  expect(cifras.map((c) => [c.nombre, c.gasto])).toEqual([
    ["A", 1.5],
    ["a", 0],
  ]);
  const url = new URL(String(falso.mock.calls[2][0]));
  expect(url.searchParams.get("after")).toBe("x1");
  expect(JSON.parse(url.searchParams.get("time_ranges[]")!)).toMatchObject({ until: "2027-01-02" });
});

test("distingue una clave rechazada y no acepta respuestas incompletas", async () => {
  responde([401, {}]);
  await expect(leeCifras("2027-01-01")).rejects.toBeInstanceOf(ClaveRechazada);
  responde([200, { currency_code: "MXN" }], [200, { data: [fila], has_more: true, last_id: null }]);
  await expect(leeCifras("2020-01-01")).rejects.toMatchObject({ code: "RESPUESTA_INCOMPLETA" });
  responde([200, { currency_code: "MXN" }], [200, { data: [{ ...fila, clicks: "1" }] }]);
  await expect(leeCifras("2020-01-01")).rejects.toThrow();
});
