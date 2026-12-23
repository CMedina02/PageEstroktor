import { expect, test } from "vitest";
import { EJEMPLO } from "./ejemplo";
import { aSlug, esquemaCarga, esquemaProyecto } from "./esquema";

test("crea direcciones limpias", () => {
  expect(aSlug("¿Cuánto cuesta una nave? Guía 2027")).toBe("cuanto-cuesta-una-nave-guia-2027");
  expect(aSlug("  ¡¿?!  ")).toBeNull();
  expect(aSlug("Panel")).toBeNull();
  const largo = aSlug("palabra ".repeat(30))!;
  expect(largo.length).toBeLessThanOrEqual(80);
  expect(largo.endsWith("palabra")).toBe(true);
  expect(aSlug("a".repeat(200))).toHaveLength(80);
});

test("el contenido de ejemplo es válido", () => {
  expect(esquemaCarga.parse(EJEMPLO)).toEqual(EJEMPLO);
});

test("no acepta rutas de foto fuera de la carpeta", () => {
  const base = { nombre: "A", tipo: "B", texto: "C", alt: "", publicado: true };
  for (const imagen of ["../.env", "/etc/x.png", "https://otro.example/x.png", "fotos/../x.png", "x.svg"]) {
    expect(esquemaProyecto.safeParse({ ...base, imagen }).success).toBe(false);
  }
  expect(esquemaProyecto.safeParse({ ...base, imagen: "fotos/a-1.webp" }).success).toBe(true);
});
