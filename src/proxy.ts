import { NextResponse, type NextRequest } from "next/server";

/** Pone la política de contenido: solo se ejecuta el código propio, con una clave distinta por visita. */
export function proxy(solicitud: NextRequest) {
  const nonce = crypto.randomUUID();
  const enDesarrollo = process.env.NODE_ENV === "development";
  const politica = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${enDesarrollo ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");

  const cabeceras = new Headers(solicitud.headers);
  cabeceras.set("Content-Security-Policy", politica);
  const respuesta = NextResponse.next({ request: { headers: cabeceras } });
  respuesta.headers.set("Content-Security-Policy", politica);
  if (process.env.APP_URL?.startsWith("https:")) {
    respuesta.headers.set("Strict-Transport-Security", "max-age=31536000");
  }
  return respuesta;
}

export const config = { matcher: "/((?!api/|medios/|firmac/|_next/).*)" };
