import { execSync } from "node:child_process";
import { CUENTA } from "./cuenta";

/** Llena la base desechable: tablas, contenido de ejemplo y una cuenta. */
export default function preparar() {
  execSync("npm run db:tablas && npm run contenido", { stdio: "ignore" });
  execSync("npx tsx e2e/crear-cuenta.ts", {
    input: JSON.stringify(CUENTA),
    stdio: ["pipe", "ignore", "inherit"],
  });
}
