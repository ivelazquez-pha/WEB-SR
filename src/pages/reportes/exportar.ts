import type { APIRoute } from 'astro';
import { guardiaLocal } from '../../lib/server/soloLocal';
import { CABECERAS_BASE, aCsv, hoyAr, leerFiltros, todas } from '../../lib/server/reportes';

export const prerender = false;

export const GET: APIRoute = (ctx) => {
  const bloqueo = guardiaLocal(ctx);
  if (bloqueo) return bloqueo;
  const csv = aCsv(todas(leerFiltros(ctx.url.searchParams)));
  return new Response(csv, {
    status: 200,
    headers: {
      ...CABECERAS_BASE,
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="consultas-${hoyAr()}.csv"`,
      'X-Content-Type-Options': 'nosniff',
    },
  });
};
