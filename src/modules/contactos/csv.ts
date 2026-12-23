import type { Contacto } from "./consultas";

const COLUMNAS: [string, keyof Contacto][] = [
  ["Fecha", "fecha"],
  ["Nombre", "nombre"],
  ["Teléfono", "telefono"],
  ["Correo", "correo"],
  ["Contactó por", "canal"],
  ["Llegó desde", "origen"],
  ["Sitio de procedencia", "procedencia"],
  ["Campaña", "campana"],
  ["Tipo de proyecto", "tipo"],
  ["Ciudad", "ciudad"],
  ["Detalles", "detalles"],
];

/* Un texto que empieza con estos signos se ejecutaría como fórmula en Excel: se antepone un apóstrofo. */
const celda = (valor: unknown) => {
  const texto = String(valor ?? "");
  return `"${(/^\s*[=+\-@]/.test(texto) ? `'${texto}` : texto).replaceAll('"', '""')}"`;
};

/** Archivo CSV que Excel abre con acentos correctos. */
export function aCsv(contactos: Contacto[]) {
  const filas = [
    COLUMNAS.map(([titulo]) => titulo),
    ...contactos.map((c) => COLUMNAS.map(([, campo]) => c[campo])),
  ];
  return "\uFEFF" + filas.map((fila) => fila.map(celda).join(",")).join("\r\n");
}
