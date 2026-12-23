# PageEstroktor

Sitio web y panel de Estroktor, con Next.js, TypeScript y MariaDB.

## Arranque local

Requiere Node.js 22 o superior y Docker.

```bash
cp .env.example .env   # y escribe una contraseña en DB_PASSWORD y una clave en BETTER_AUTH_SECRET
npm ci
npm run db:up
npm run db:tablas      # crea o actualiza las tablas
npm run contenido      # carga el contenido inicial (de ejemplo si no hay carpeta)
npm run usuario        # crea una cuenta del panel (/panel) o cambia su contraseña
npm run ejemplo        # opcional: contactos, correos y anuncios inventados; se quitan con `npm run ejemplo -- borrar`
npm run dev            # http://127.0.0.1:3000
```

Antes de cada commit: `npm run check`.

Pruebas en el navegador, con una base desechable y datos inventados: `npm run build && npm run e2e` (usa Microsoft Edge).

Este repositorio solo contiene código y datos de ejemplo. No subir contraseñas, datos de personas ni contenido real.
