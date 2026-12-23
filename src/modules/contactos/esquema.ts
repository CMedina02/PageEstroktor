import { z } from "zod";

export const TIPOS = [
  "Nave industrial",
  "Arcotecho o cubierta",
  "Puente",
  "Parapeto",
  "Ingeniería",
  "Otro",
] as const;

/** Deja solo los dígitos y quita la clave de México (52 o 521). */
export function limpiaTelefono(valor: string) {
  const digitos = valor.replace(/\D/g, "");
  return digitos.replace(/^521?(?=\d{10}$)/, "");
}

const opcional = (largo: number) =>
  z
    .string()
    .trim()
    .max(largo)
    .transform((v) => v || null)
    .nullish()
    .transform((v) => v ?? null);

const persona = {
  nombre: z
    .string("Escribe tu nombre.")
    .trim()
    .min(1, "Escribe tu nombre.")
    .max(120, "El nombre es muy largo."),
  telefono: z
    .string("Escribe un teléfono de 10 dígitos.")
    .max(30, "Escribe un teléfono de 10 dígitos.")
    .transform(limpiaTelefono)
    .pipe(z.string().regex(/^\d{10,15}$/, "Escribe un teléfono de 10 dígitos.")),
};

export const esquemaWhatsapp = z.object(persona);

export const esquemaCotizacion = z.object({
  ...persona,
  tipo: z.enum(TIPOS, "Elige un tipo de proyecto."),
  ciudad: opcional(120),
  detalles: opcional(2000),
});

/* Datos de la visita: son informativos, así que un valor raro se descarta sin rechazar el envío. */
const dato = z.string().trim().max(120).optional().catch(undefined);

export const esquemaVisita = z
  .object({
    procedencia: dato,
    fuente: dato,
    medio: dato,
    campana: dato,
    anuncioGoogle: z.boolean().optional().catch(undefined),
  })
  .nullable()
  .catch(null);

export const esquemaPagina = z
  .string()
  .max(120)
  .regex(/^\/[a-z0-9/-]*$/)
  .catch("/");
