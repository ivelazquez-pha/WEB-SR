// @ts-check
import { defineConfig, envField } from 'astro/config';
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';

const SITE = 'https://saludrenal.com.ar';
const secret = () => envField.string({ context: 'server', access: 'secret', optional: true });

// Las páginas se generan estáticas (prerender, es el modo por defecto). Solo los endpoints /api/* y /enviado
// llevan `export const prerender = false` y corren en el servidor Node.
export default defineConfig({
  site: SITE,
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  // URLs sin barra final (/dialisis) y archivos dialisis.html: canonical y sitemap coinciden
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'always' },
  compressHTML: true,
  // Detrás de Caddy se confía en X-Forwarded-Host/Proto solo para estos dominios (necesario para el chequeo de origen/CSRF)
  security: {
    allowedDomains: [
      { hostname: 'saludrenal.com.ar', protocol: 'https' },
      { hostname: 'www.saludrenal.com.ar', protocol: 'https' },
      { hostname: 'localhost' },
      { hostname: '127.0.0.1' },
    ],
  },
  // Variables de entorno leídas en tiempo de ejecución (no quedan dentro del bundle). Ver .env.example
  env: {
    schema: {
      SMTP_HOST: secret(),
      SMTP_PORT: secret(),
      SMTP_SECURE: secret(),
      SMTP_USER: secret(),
      SMTP_PASS: secret(),
      MAIL_TO: secret(),
      MAIL_FROM: secret(),
      DATA_DIR: secret(),
      TRUST_PROXY: secret(),
      MAX_CV_MB: secret(),
      RATE_LIMIT_MAX: secret(),
      RATE_LIMIT_WINDOW_MIN: secret(),
    },
  },
  vite: { ssr: { external: ['better-sqlite3'] } },
  integrations: [
    sitemap({
      // Solo páginas públicas e indexables
      filter: (page) => !/\/(404|enviado|api|reportes)(\/|$)/.test(page),
      serialize(item) {
        const home = item.url === `${SITE}/`;
        return { ...item, lastmod: new Date().toISOString(), changefreq: home ? 'weekly' : 'monthly', priority: home ? 1.0 : 0.8 };
      },
    }),
  ],
});
