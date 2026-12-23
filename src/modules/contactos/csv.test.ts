import { expect, test } from "vitest";
import type { Contacto } from "./consultas";
import { aCsv } from "./csv";

test("escapa comillas, saltos y fórmulas", () => {
  const contacto = {
    nombre: '=HYPERLINK("x")',
    telefono: "5500000000",
    detalles: 'Nave "A",\n20 m',
  } as Contacto;
  const csv = aCsv([contacto]);
  expect(csv.startsWith('\uFEFF"Fecha"')).toBe(true);
  expect(csv).toContain(`"'=HYPERLINK(""x"")"`);
  expect(csv).toContain('"5500000000"');
  expect(csv).toContain('"Nave ""A"",\n20 m"');
});
