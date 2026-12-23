import { z } from "zod";
import { auth, LARGO_MINIMO } from "./auth";

const esquema = z.object({
  nombre: z.string().trim().min(1, "Escribe el nombre.").max(120, "El nombre es muy largo."),
  correo: z.string().trim().toLowerCase().max(254).pipe(z.email("El correo no es válido.")),
  contrasena: z
    .string()
    .min(LARGO_MINIMO, `La contraseña debe tener al menos ${LARGO_MINIMO} caracteres.`)
    .max(128, "La contraseña admite hasta 128 caracteres."),
});

/** Crea la cuenta; si el correo ya existe, cambia su nombre y contraseña y cierra sus sesiones. */
export async function guardaUsuario(datos: z.input<typeof esquema>): Promise<"creado" | "actualizado"> {
  const { nombre, correo, contrasena } = esquema.parse(datos);
  const { internalAdapter, password } = await auth().$context;
  const cifrada = await password.hash(contrasena);

  const existente = await internalAdapter.findUserByEmail(correo);
  if (existente) {
    await internalAdapter.updateUser(existente.user.id, { name: nombre });
    await internalAdapter.updatePassword(existente.user.id, cifrada);
    await internalAdapter.deleteUserSessions(existente.user.id);
    return "actualizado";
  }
  const nuevo = await internalAdapter.createUser(
    { name: nombre, email: correo, emailVerified: true },
    { method: "admin" },
  );
  await internalAdapter.linkAccount({
    userId: nuevo.id,
    accountId: nuevo.id,
    providerId: "credential",
    password: cifrada,
  });
  return "creado";
}
