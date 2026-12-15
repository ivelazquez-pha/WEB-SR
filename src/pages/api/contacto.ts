import type { APIRoute } from 'astro';
import { procesar } from '../../lib/server/submit';

export const prerender = false;

export const POST: APIRoute = (ctx) => procesar(ctx, 'contacto');

// Cualquier otro método: 405
export const ALL: APIRoute = () => new Response(null, { status: 405, headers: { Allow: 'POST' } });
