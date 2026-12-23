import { readFileSync } from "node:fs";
import { guardaUsuario } from "@/modules/usuarios/alta";

await guardaUsuario(JSON.parse(readFileSync(0, "utf8")));
process.exit(0);
