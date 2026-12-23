/* Límite de envíos en memoria: basta mientras la aplicación corra en un solo proceso. */
const usos = new Map<string, number[]>();

/** Registra un uso de `clave` y dice si sigue dentro de `maximo` por `periodo` (ms). */
export function permite(clave: string, maximo: number, periodo: number, ahora = Date.now()) {
  if (usos.size > 5000) {
    for (const [k, tiempos] of usos) if (tiempos.at(-1)! <= ahora - periodo) usos.delete(k);
  }
  const recientes = (usos.get(clave) ?? []).filter((t) => t > ahora - periodo);
  if (recientes.length >= maximo) return false;
  recientes.push(ahora);
  usos.set(clave, recientes);
  return true;
}

/** Borra los usos de `clave`, por ejemplo tras un acceso correcto. */
export function olvida(clave: string) {
  usos.delete(clave);
}
