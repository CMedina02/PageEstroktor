import { notFound } from "next/navigation";

/** Cualquier otra dirección muestra la página de "no encontrada" del sitio. */
export default function Resto() {
  notFound();
}
