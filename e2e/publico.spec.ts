import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { redirecciones } from "@/lib/redirecciones";

const PAGINAS = ["/", "/blog-estructuras-metalicas", "/articulo-de-ejemplo-1", "/aviso-de-privacidad"];

for (const ruta of PAGINAS) {
  test(`${ruta}: accesible, sin errores y sin desbordarse`, async ({ page }) => {
    const errores: string[] = [];
    /* la carpeta de contenido de las pruebas está vacía: que falte una imagen es normal */
    page.on("console", (m) => m.type() === "error" && !m.text().includes("404") && errores.push(m.text()));
    page.on("pageerror", (e) => errores.push(e.message));
    await page.goto(ruta);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      new RegExp(`${ruta}$|:3100$`),
    );

    for (const ancho of [360, 390, 768, 1024, 1366, 1920]) {
      await page.setViewportSize({ width: ancho, height: 800 });
      const medidas = await page.evaluate(() => [innerWidth, document.documentElement.scrollWidth]);
      expect(Math.max(...medidas), `ancho ${ancho}`).toBeLessThanOrEqual(ancho);
    }
    for (const ancho of [390, 1366]) {
      await page.setViewportSize({ width: ancho, height: 800 });
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(violations.map((v) => [v.id, v.nodes[0].html])).toEqual([]);
    }
    expect(errores).toEqual([]);
  });
}

test("las direcciones anteriores llevan a una página que existe", async ({ request }) => {
  for (const { source, destination } of redirecciones) {
    const ruta = source
      .replace("/:resto*", "/algo")
      .replace(":nombre", "algo")
      .replace(":articulo", "articulo-de-ejemplo-1");
    const respuesta = await request.get(ruta, { maxRedirects: 0 });
    expect(respuesta.status(), ruta).toBe(308);
    expect(respuesta.headers().location, ruta).toBe(
      destination.replace(":articulo", "articulo-de-ejemplo-1"),
    );
    expect((await request.get(`${ruta}/`)).status(), ruta).toBe(200);
  }
});

test("una dirección inexistente responde 404 con la página del sitio", async ({ page }) => {
  for (const ruta of ["/no-existe", "/no/existe"]) {
    expect((await page.goto(ruta))?.status()).toBe(404);
    await expect(page.locator("#cotizar")).toBeVisible();
  }
});

test("cabeceras de seguridad y copia de pruebas sin indexar", async ({ request }) => {
  const respuesta = await request.get("/");
  const cabeceras = respuesta.headers();
  expect(cabeceras["content-security-policy"]).toContain("strict-dynamic");
  expect(cabeceras["x-frame-options"]).toBe("DENY");
  expect(cabeceras["x-content-type-options"]).toBe("nosniff");
  expect(await respuesta.text()).toContain("noindex");
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /\n");
  expect(await (await request.get("/sitemap.xml")).text()).toContain("/articulo-de-ejemplo-4");
});

test("el menú del celular se usa con teclado", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  const boton = page.getByRole("button", { name: "Menú" });
  await boton.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("link", { name: "Blog", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(boton).toBeFocused();
});

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`el puente del pie se arma con el teclado (movimiento: ${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/");
    const pie = page.locator("#cotizar");
    const etapa = pie.locator("[aria-live]").first();
    await pie.locator('[name="nombre"]').focus();
    await page.keyboard.type("Ana");
    await expect(etapa).toContainText("Columnas.");
    await page.keyboard.press("Tab");
    await page.keyboard.type("55");
    await expect(etapa).toContainText("Accesos.");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.type("Mérida");
    await expect(etapa).toContainText("Armadura.");
    await page.keyboard.press("Tab");
    await page.keyboard.type("Un puente");
    await expect(etapa).toContainText("Protección.");
    const lienzo = pie.locator("canvas");
    await expect(lienzo).toHaveAttribute("data-lista");
    if (reducedMotion === "reduce") {
      await page.waitForTimeout(1000);
      const antes = await lienzo.screenshot();
      await page.waitForTimeout(500);
      expect(antes.equals(await lienzo.screenshot())).toBe(true);
    }
    /* borrar un dato quita su etapa */
    for (const campo of ["nombre", "telefono", "ciudad", "detalles"])
      await pie.locator(`[name="${campo}"]`).fill("");
    await expect(etapa).toContainText("Cada dato");
  });
}

test("sin gráficos en tres dimensiones se ve la imagen del puente y el formulario responde", async ({
  page,
}) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/aviso-de-privacidad");
  const lienzo = page.locator("#cotizar canvas");
  await lienzo.scrollIntoViewIfNeeded();
  await expect(lienzo).toHaveAttribute("data-falla");
  await expect(lienzo).toHaveCSS("background-image", /puente\.webp/);
  await page.locator('#cotizar [name="nombre"]').fill("Ana");
  await expect(page.locator("#cotizar [aria-live]").first()).toContainText("Columnas.");
});
