export const BANDEJAS = ["cotizacion", "revisar", "descartado"] as const;
export type Bandeja = (typeof BANDEJAS)[number];

/** Avisos cuando no se puede leer el buzón. */
export const FALLAS = {
  acceso: "El buzón rechazó la contraseña. Avisa a Sistemas.",
  conexion: "No se pudo leer el buzón. Inténtalo más tarde.",
};

export const NOMBRE_BANDEJA: Record<Bandeja, string> = {
  cotizacion: "Cotización o compra",
  revisar: "Por revisar",
  descartado: "Descartado",
};
