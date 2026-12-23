/* Crea una cuenta del panel o le cambia la contraseña: npm run usuario */
import { existsSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { ZodError } from "zod";
import { guardaUsuario } from "@/modules/usuarios/alta";

if (existsSync(".env")) process.loadEnvFile(".env");

/* mientras se escribe la contraseña no se muestra nada en pantalla */
let oculto = false;
const pantalla = new Writable({
  write(texto, _, listo) {
    if (!oculto) process.stdout.write(texto);
    listo();
  },
});
const consola = createInterface({ input: process.stdin, output: pantalla, terminal: process.stdin.isTTY });

async function pideContrasena(texto: string) {
  process.stdout.write(texto);
  oculto = true;
  const valor = await consola.question("");
  oculto = false;
  process.stdout.write("\n");
  return valor;
}

try {
  const nombre = await consola.question("Nombre: ");
  const correo = await consola.question("Correo: ");
  const contrasena = await pideContrasena("Contraseña (12 caracteres o más, no se verá): ");
  if (contrasena !== (await pideContrasena("Repite la contraseña: "))) {
    throw new Error("Las contraseñas no coinciden.");
  }
  console.log(`Usuario ${await guardaUsuario({ nombre, correo, contrasena })}.`);
  process.exit(0);
} catch (error) {
  const { cause, message } = error as { cause?: { code?: string }; message: string };
  const motivo = error instanceof ZodError ? error.issues[0].message : (cause?.code ?? message);
  console.error(`No se guardó: ${motivo}`);
  process.exit(1);
}
