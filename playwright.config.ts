import { randomBytes } from "node:crypto";
import { tmpdir } from "node:os";
import { defineConfig } from "@playwright/test";

/* Usa una base desechable (servicio `pruebas` de compose.yaml) y otro puerto: no toca los datos locales. */
Object.assign(process.env, {
  DB_HOST: "127.0.0.1",
  DB_PORT: "3308",
  DB_NAME: "pruebas",
  DB_USER: "pruebas",
  DB_PASSWORD: "pruebas",
  APP_URL: "http://127.0.0.1:3100",
  CONTENIDO_DIR: tmpdir(),
  IMAP_HOST: "",
  ADS_CLAVE: "",
});
process.env.BETTER_AUTH_SECRET = process.env.PRUEBAS_SECRETO ??= randomBytes(32).toString("hex");

export default defineConfig({
  testDir: "e2e",
  globalSetup: "./e2e/preparar.ts",
  fullyParallel: true,
  workers: 4,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: "list",
  use: { baseURL: process.env.APP_URL, channel: "msedge", locale: "es-MX" },
  webServer: {
    command: "npx next start -H 127.0.0.1 -p 3100",
    url: "http://127.0.0.1:3100/robots.txt",
  },
});
