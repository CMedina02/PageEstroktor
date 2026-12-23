/* El centro de México está siempre en UTC-6: ya no usa horario de verano. */
const DESFASE = 6 * 60 * 60_000;
export const ZONA = "America/Mexico_City";

/** Primer instante de un mes en México, como fecha UTC. `meses` se mueve desde el mes de `fecha`. */
export function inicioDeMes(fecha: Date, meses = 0) {
  const local = new Date(fecha.getTime() - DESFASE);
  return new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth() + meses, 1) + DESFASE);
}

/** Hace `meses` meses; si ese día no existe, usa el último del mes. */
export function hace(meses: number, desde: Date) {
  const fecha = new Date(desde);
  fecha.setUTCMonth(fecha.getUTCMonth() - meses);
  if (fecha.getUTCDate() !== desde.getUTCDate()) fecha.setUTCDate(0);
  return fecha;
}

const LARGA = new Intl.DateTimeFormat("es-MX", { timeZone: ZONA, dateStyle: "long" });

/** Fecha como "11 de septiembre de 2026". */
export const fechaLarga = (fecha: Date) => LARGA.format(fecha);

const CON_HORA = new Intl.DateTimeFormat("es-MX", {
  timeZone: ZONA,
  dateStyle: "medium",
  timeStyle: "short",
});

/** Fecha y hora cortas en México. */
export const fechaHora = (fecha: Date) => CON_HORA.format(fecha);

/** Día en México con la forma AAAA-MM-DD. */
export const diaMexico = (fecha: Date) => fecha.toLocaleDateString("en-CA", { timeZone: ZONA });
