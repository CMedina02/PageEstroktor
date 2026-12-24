export const serie = (cuantos: number) => Array.from({ length: cuantos }, (_, i) => i);

/** Azar repetible: el dibujo siempre sale igual. */
export function azar(semilla: number) {
  return () => {
    semilla = (semilla * 16807) % 2147483647;
    return semilla / 2147483647;
  };
}
