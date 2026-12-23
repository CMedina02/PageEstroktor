/** Datos para buscadores (schema.org). */
export function DatosEstructurados({ datos }: { datos: Record<string, unknown> }) {
  /* se escapa "<" para que un texto no pueda cerrar la etiqueta */
  const json = JSON.stringify({ "@context": "https://schema.org", ...datos }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
