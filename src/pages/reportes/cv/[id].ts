import type { APIRoute } from 'astro';
import { readFile } from 'node:fs/promises';
import { guardiaLocal, respuesta404 } from '../../../lib/server/soloLocal';
import { CABECERAS_BASE, contentTypeCv, nombreDescarga, parseId, porId, rutaCvSegura } from '../../../lib/server/reportes';

export const prerender = false;

export const GET: APIRoute = async (ctx) => {
  const bloqueo = guardiaLocal(ctx);
  if (bloqueo) return bloqueo;
  const id = parseId(ctx.params.id);
  const c = id ? porId(id) : null;
  if (!c) return respuesta404();
  const ruta = rutaCvSegura(c.cv_path);
  if (!ruta) return respuesta404();
  let datos: Buffer;
  try {
    datos = await readFile(ruta);
  } catch {
    return respuesta404();
  }
  const n = nombreDescarga(c);
  return new Response(new Uint8Array(datos), {
    status: 200,
    headers: {
      ...CABECERAS_BASE,
      'Content-Type': contentTypeCv(ruta),
      'Content-Length': String(datos.length),
      'Content-Disposition': `attachment; filename="${n.ascii}"; filename*=UTF-8''${n.utf8}`,
      'X-Content-Type-Options': 'nosniff',
    },
  });
};
