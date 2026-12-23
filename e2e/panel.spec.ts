import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { CUENTA } from "./cuenta";

async function entra(page: Page, contrasena = CUENTA.contrasena, correo = CUENTA.correo) {
  await page.goto("/panel/entrar");
  await page.locator('[name="correo"]').fill(correo);
  await page.locator('[name="contrasena"]').fill(contrasena);
  await page.getByRole("button", { name: "Entrar" }).click();
}

const RUTAS = [
  "/panel",
  "/panel/correo",
  "/panel/contactos",
  "/panel/anuncios",
  "/panel/contenido",
  "/panel/contenido/blog/nuevo",
  "/panel/contenido/textos/aviso",
  "/panel/ajustes",
];

test("sin sesión no se ve nada del panel", async ({ request }) => {
  for (const ruta of [...RUTAS, "/panel/contactos/exportar"]) {
    const respuesta = await request.get(ruta, { maxRedirects: 0 });
    expect([307, 401, 403], ruta).toContain(respuesta.status());
  }
  expect((await request.post("/api/tareas")).status()).toBeGreaterThanOrEqual(400);
});

test("una cotización y un WhatsApp llegan al panel con su origen", async ({ page }) => {
  await page.goto("/?utm_source=openai&utm_medium=paid&utm_campaign=campana-de-prueba");
  const cotizar = page.locator("#cotizar form");
  await cotizar.locator('[name="nombre"]').fill("Persona Cotiza");
  await cotizar.locator('[name="telefono"]').fill("5500000001");
  await cotizar.getByRole("button", { name: "Pedir cotización" }).click();
  await expect(cotizar.getByRole("status")).toContainText("Recibimos tu solicitud");

  await page.getByRole("button", { name: "Escríbenos por WhatsApp" }).click();
  const ventana = page.getByRole("dialog");
  await ventana.locator('[name="nombre"]').fill("Persona Escribe");
  await ventana.locator('[name="telefono"]').fill("5500000002");
  await ventana.getByRole("button", { name: "Continuar a WhatsApp" }).click();
  await expect(ventana.getByRole("status")).toContainText("Guardamos tus datos");

  await entra(page);
  await expect(page).toHaveURL(/\/panel$/);
  await page.goto("/panel/contactos");
  for (const nombre of ["Persona Cotiza", "Persona Escribe"]) {
    await expect(page.getByRole("listitem").filter({ hasText: nombre })).toContainText("ChatGPT Ads");
  }
});

test("un artículo se ve en la página solo al publicarlo", async ({ page }) => {
  await entra(page);
  await expect(page).toHaveURL(/\/panel$/);
  await page.goto("/panel/contenido/blog/nuevo");
  await page.locator('[name="titulo"]').fill("Artículo recién escrito");
  await page.locator('[name="resumen"]').fill("Un resumen.");
  await page.locator('[name="cuerpo"]').fill("Un párrafo.");
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page).toHaveURL(/blog\/\d+/);
  expect((await page.request.get("/articulo-recien-escrito")).status()).toBe(404);

  await page.locator('[name="publicado"]').check();
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByRole("status").last()).toContainText("Guardado");
  expect((await page.request.get("/articulo-recien-escrito")).status()).toBe(200);
});

for (const ruta of RUTAS) {
  test(`${ruta}: accesible`, async ({ page }) => {
    await entra(page);
    await expect(page).toHaveURL(/\/panel$/);
    await page.goto(ruta);
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(violations.map((v) => [v.id, v.nodes[0].html])).toEqual([]);
  });
}

test("cinco contraseñas erróneas bloquean la cuenta", async ({ page }) => {
  for (let i = 0; i < 5; i++) {
    await entra(page, "contrasena-erronea", "otra@example.com");
    await expect(page.getByText("Correo o contraseña incorrectos.")).toBeVisible();
  }
  await entra(page, "contrasena-erronea", "otra@example.com");
  await expect(page.getByText("Demasiados intentos")).toBeVisible();
});
