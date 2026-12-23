import Link from "next/link";

/** Aviso breve que acompaña a cada formulario. */
export function AvisoCorto() {
  return (
    <p>
      Usaremos tus datos para atender tu solicitud. Consulta el{" "}
      <Link href="/aviso-de-privacidad">aviso de privacidad</Link>.
    </p>
  );
}
