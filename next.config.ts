import type { NextConfig } from "next";
import { redirecciones } from "./src/lib/redirecciones";

const config: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["imapflow"],
  /* en servicios sin disco propio las imágenes viajan con el programa; si la carpeta no está, no se agrega nada */
  outputFileTracingIncludes: { "/**": ["./contenido-local/**/*"] },
  async redirects() {
    return [
      {
        source: "/:ruta*",
        has: [{ type: "host", value: "www.estroktor.com" }],
        destination: "https://estroktor.com/:ruta*",
        permanent: true,
      },
      ...redirecciones,
    ];
  },
  async rewrites() {
    /* las firmas de correo de la empresa cargan sus imágenes desde aquí */
    return [{ source: "/firmac/:archivo", destination: "/medios/firmac/:archivo" }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/panel/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
    ];
  },
};

export default config;
