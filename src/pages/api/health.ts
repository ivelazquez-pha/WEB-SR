import type { APIRoute } from 'astro';
import { pingDb } from '../../lib/server/db';

export const prerender = false;

/** Para el healthcheck de Docker: responde 200 si el servidor y la base funcionan */
export const GET: APIRoute = () => {
  try {
    return new Response(JSON.stringify({ ok: pingDb() }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  } catch {
    return new Response(JSON.stringify({ ok: false }), { status: 503, headers: { 'Content-Type': 'application/json' } });
  }
};
