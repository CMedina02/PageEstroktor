/* Direcciones del sitio anterior y a dónde llevan ahora. */
const OBRAS = [
  "construcion-puentes-carretero",
  "luminarias-para-estadios",
  "proyecto-:nombre",
  "bodegas-industriales-cotizacion",
  "fabricacion-puente-peatonal",
  "fabricacion-puente-peatonales",
];

const RUTAS: Record<string, string[]> = {
  "/": ["/home", "/fabricantes-estructuras-metalicas", "/homepage-2", "/weekly", "/landing/:resto*"],
  "/#obras": [
    "/proyectos-de-estructuras-metalicas",
    "/portfolios/:resto*",
    "/projects/:resto*",
    ...OBRAS.map((obra) => `/portfolio/${obra}`),
  ],
  "/#servicios": [
    "/estructuras-metalicas-cotizacion",
    "/puentes-de-aluminio-cotizacion",
    "/parapetos-de-aluminio-cotizacion",
    "/arcotechos-cotizacion",
    "/cotizacion-de-planos-estructurales",
    "/portfolio/:resto*",
  ],
  "/#cotizar": ["/cotizacion-proyectos", "/contact", "/contacto"],
  "/blog-estructuras-metalicas": ["/blog", "/category/:resto*", "/tag/:resto*", "/feed"],
  "/:articulo": ["/:articulo/amp", "/:articulo/feed"],
  "/sitemap.xml": ["/sitemap_index.xml"],
};

export const redirecciones = Object.entries(RUTAS).flatMap(([destination, origenes]) =>
  origenes.map((source) => ({ source, destination, permanent: true })),
);
