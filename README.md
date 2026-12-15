# Salud Renal — saludrenal.com.ar

Sitio en Astro, copia pixel perfect de los frames de Figma (`web-Salud-Renal`): la home y 10 páginas internas.
Las páginas se generan estáticas; solo los formularios (`/api/*`) corren en un servidor Node con SQLite y envío de mail.

## Uso

```bash
pnpm install
pnpm dev          # http://localhost:4321  (los formularios guardan en ./data; sin SMTP no mandan mail)
pnpm build        # genera /dist/client (estático) y /dist/server (Node)
node dist/server/entry.mjs   # producción local (HOST/PORT por variables de entorno)
```

Gestor de paquetes: **pnpm** (`pnpm-lock.yaml`). Variables de entorno: copiar `.env.example` a `.env`.

## Cómo está hecho el pixel perfect

- En los CSS, la unidad `fx` es 1px del frame de Figma de 1920px. `postcss.config.cjs` la convierte a
  `calc(var(--u) * N)`, donde `--u = min(100cqw, 1920px) / 1920`.
  - A **1920px** de ancho todo coincide al píxel con Figma (posiciones verificadas en el navegador, Δ = 0).
  - Entre **1100 y 1920px** el diseño escala proporcionalmente.
  - Por debajo de **1100px** pasa a un layout apilado para tablet y celular (en Figma no hay diseño mobile).
- Todos los textos, colores y estados hover (botones, "Conocé más" y tarjetas de servicios) salen de Figma.

## Contenido editable

`src/data/site.ts` tiene los textos de navegación, categorías, estadísticas y servicios, los destinos
de los links (`LINKS`) y los datos de contacto para el SEO (`SITE.email`, `telefono`, `direccion`).

## SEO incluido

- `title` (< 60) y `description` (< 160) únicos por página, canonical sin `.html` ni barra final, `lang="es-AR"`,
  `hreflang`, Open Graph y Twitter por página (la imagen es el hero de cada página recortado a 1200x630; la home usa `public/og-image.jpg`).
- JSON-LD: Organization + LocalBusiness (con la dirección del diseño y el catálogo de servicios), WebSite, WebPage,
  y en las páginas internas BreadcrumbList + Service. Teléfono y mail se omiten mientras `SITE.telefono` / `SITE.email` estén vacíos.
- `robots.txt` (bloquea `/api/` y `/enviado`), `sitemap-index.xml` con las 11 URLs públicas (sin 404 ni `/enviado`), 404 y `/enviado` con noindex.
- Un solo H1 por página con jerarquía H2/H3, alt en las imágenes de contenido (las decorativas llevan `alt=""`).
- Rendimiento: preload del hero de la home (mismas URLs que el `<picture>`) y de 3 tipografías (`font-display: swap`),
  imágenes AVIF/WebP con `width`/`height` (sin CLS), lazy salvo el hero, CSS inline.
- Pendiente de tu lado: alta en **Google Search Console** (verificar el dominio y enviar `https://saludrenal.com.ar/sitemap-index.xml`),
  ficha de **Google Business Profile** con la misma dirección y, cuando existan, teléfono y mail en `src/data/site.ts`.

## Formularios (contacto y CV)

`POST /api/contacto` (4 campos) y `POST /api/trabajo` (3 campos + CV). El navegador envía por `fetch` y muestra el diálogo "Gracias";
sin JavaScript el `<form>` hace POST normal y redirige a `/enviado`.

Qué hace el servidor, en orden: límite de envíos por IP → validación (Zod) → honeypot → valida el CV (PDF/DOC/DOCX, máx. 5 MB,
extensión **y** firma real del archivo) → guarda en SQLite (`DATA_DIR/saludrenal.db`, tabla `consultas`) y el CV en
`DATA_DIR/cv/AAAA-MM/<uuid>.<ext>` (nunca público) → manda el mail con el CV adjunto y `Reply-To` al remitente.
Si el SMTP falla, la consulta **no se pierde**: queda guardada con `mail_estado = 'error'` y el motivo en `mail_error`.

Ver las consultas (por ahora, por consola; no hay panel):

```bash
docker compose exec web node -e "const D=require('better-sqlite3');console.table(new D('/data/saludrenal.db',{readonly:true}).prepare(\"select id,created_at,tipo,nombre,email,telefono,mail_estado from consultas order by id desc limit 20\").all())"
```

## Despliegue en la VM (Docker + Caddy)

1. En la VM: Docker con Compose y Caddy 2. DNS de `saludrenal.com.ar` y `www` apuntando a la IP pública; puertos 80 y 443 abiertos.
2. `cp .env.example .env` y completar `SMTP_*`, `MAIL_TO`, `MAIL_FROM` (ver comentarios dentro del archivo).
3. `docker compose up -d --build` → la app queda en `127.0.0.1:4321` (solo local) con el volumen `saludrenal-data` montado en `/data`.
4. Copiar el `Caddyfile` a `/etc/caddy/Caddyfile` y `sudo systemctl reload caddy`. Caddy emite el certificado HTTPS solo
   y agrega caché larga para `/_astro/*`, límite de 6 MB al cuerpo y cabeceras de seguridad.
5. Salud: `curl https://saludrenal.com.ar/api/health` → `{"ok":true}` (el contenedor tiene HEALTHCHECK propio).
6. **Respaldo**: el volumen `saludrenal-data` contiene la base y los CV. Ejemplo:
   `docker run --rm -v saludrenal-data:/data -v "$PWD":/backup busybox tar czf /backup/saludrenal-data-$(date +%F).tgz -C /data .`
7. Actualizar el sitio: `git pull && docker compose up -d --build` (el volumen no se toca).

`TRUST_PROXY=true` (ya fijado en el compose) hace que el límite de envíos use la IP real que manda Caddy; no lo actives si expones el contenedor directo a Internet.


## Pendientes

- Textos del diseño que parecen typos o placeholders (se dejaron tal cual): "UNICACIÓN" (footer),
  "Equipos medicos instalados" (sin tilde), "Título de impacto" y su texto de ejemplo.
- La tarjeta "Servicio Técnico" está 4px más abajo que las demás en Figma (y=2417 contra 2413). Se respetó.
- Hay notas del diseñador en el lienzo de Figma: "cambiar maquina dialisis", "cambiar bomba de infusión",
  "AGREGAR LA UT" y "Unificar colores de pharma en salud".
- No existen las secciones "Ubicación" ni "Contacto" ni páginas de detalle. Esos links apuntan al footer (`#contacto`).
- Completar email, teléfono y dirección en `SITE`. Se agregan solos al JSON-LD.
- Después de publicar, dar de alta el sitio en Google Search Console y enviar `https://saludrenal.com.ar/sitemap-index.xml`.
