import type { Cifra } from "./api";

type Suma = Pick<Cifra, "impresiones" | "clics" | "gasto">;
export type Resultados = Suma & {
  contactos: number;
  /** Clics por cada impresión, de 0 a 1; null si no hay impresiones. */
  ctr: number | null;
  costoClic: number | null;
  costoContacto: number | null;
};

const entre = (a: number, b: number) => (b ? a / b : null);

function resume(filas: Suma[], contactos: number): Resultados {
  const suma = (campo: keyof Suma) => filas.reduce((total, f) => total + f[campo], 0);
  const [impresiones, clics, gasto] = [suma("impresiones"), suma("clics"), suma("gasto")];
  return {
    impresiones,
    clics,
    gasto,
    contactos,
    ctr: entre(clics, impresiones),
    costoClic: entre(gasto, clics),
    costoContacto: entre(gasto, contactos),
  };
}

const SEMANAS = [1, 8, 15, 22];

/** Junta las cifras de un mes con los contactos que llegaron de anuncios. */
export function calcula(cifras: Cifra[], contactos: { campanaId: string | null }[], ultimoDia: number) {
  const porCampana = Map.groupBy(cifras, (c) => c.campanaId);
  const campanas = [...porCampana]
    .map(([id, filas]) => ({
      id,
      nombre: filas[0].nombre,
      ...resume(filas, contactos.filter((c) => c.campanaId === id).length),
    }))
    .sort((a, b) => b.gasto - a.gasto || a.nombre.localeCompare(b.nombre));

  const semanas = SEMANAS.filter((inicio) => inicio <= ultimoDia).map((inicio, i) => {
    const fin = Math.min(ultimoDia, (SEMANAS[i + 1] ?? 32) - 1);
    const clics = cifras
      .filter(({ dia }) => Number(dia.slice(8)) >= inicio && Number(dia.slice(8)) <= fin)
      .reduce((total, c) => total + c.clics, 0);
    return [inicio === fin ? `Día ${inicio}` : `${inicio} al ${fin}`, clics] as const;
  });

  return {
    total: resume(cifras, contactos.length),
    campanas,
    semanas,
    /** Contactos de anuncios cuyo enlace no trae una campaña conocida. */
    sinCampana: contactos.filter((c) => !c.campanaId || !porCampana.has(c.campanaId)).length,
  };
}
