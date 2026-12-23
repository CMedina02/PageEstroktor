import { expect, test } from "vitest";
import { diaMexico, hace, inicioDeMes } from "./fechas";

test("el mes empieza a la medianoche de México", () => {
  /* 31 de diciembre a las 20:00 en México: en UTC ya es enero */
  const noche = new Date("2027-01-01T02:00:00Z");
  expect(inicioDeMes(noche).toISOString()).toBe("2026-12-01T06:00:00.000Z");
  expect(inicioDeMes(noche, 1).toISOString()).toBe("2027-01-01T06:00:00.000Z");
  expect(inicioDeMes(new Date("2027-01-15T12:00:00Z"), -1).toISOString()).toBe("2026-12-01T06:00:00.000Z");
  expect(diaMexico(noche)).toBe("2026-12-31");
});

test("hace 24 meses respeta los meses cortos", () => {
  expect(hace(24, new Date("2026-12-23T10:00:00Z")).toISOString()).toBe("2024-12-23T10:00:00.000Z");
  expect(hace(24, new Date("2028-02-29T10:00:00Z")).toISOString()).toBe("2026-02-28T10:00:00.000Z");
});
