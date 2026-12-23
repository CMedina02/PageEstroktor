/** Respuesta de una acción de formulario. */
export type Resultado = {
  ok: boolean;
  mensaje: string;
  /** Campo que hay que corregir. */
  campo?: string;
  /** Posición del campo cuando hay varios con el mismo nombre. */
  indice?: number;
  /** Dirección a la que continúa la persona. */
  destino?: string;
};

/** Código de un error de la base, sin los datos de la consulta. */
export function codigoError(error: unknown) {
  const { cause, name, code } = (error ?? {}) as { cause?: { code?: string }; name?: string; code?: string };
  return cause?.code ?? code ?? name ?? "desconocido";
}

/* El error de una consulta incluye los datos guardados: solo se registra su código. */
export function registraError(accion: string, error: unknown) {
  console.error(`[${accion}] falló: ${codigoError(error)}`);
}
