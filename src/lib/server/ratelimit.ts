import { isIP } from 'node:net';

// Ventana deslizante en memoria: suficiente para una sola instancia (un contenedor).
const hits = new Map<string, number[]>();

export function rateLimit(key: string, max: number, windowMs: number): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - recent[0])) / 1000) };
  }
  recent.push(now);
  hits.set(key, recent);
  // Evita que el mapa crezca sin límite con muchas IPs
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k);
  }
  return { ok: true, retryAfter: 0 };
}

/** IP del cliente. Con TRUST_PROXY=true (detrás de Caddy) toma el primer valor válido de X-Forwarded-For. */
export function clientIp(request: Request, clientAddress: string | undefined, trustProxy: boolean): string {
  if (trustProxy) {
    const first = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
    if (first && isIP(first)) return first;
  }
  return clientAddress && isIP(clientAddress) ? clientAddress : 'desconocida';
}
