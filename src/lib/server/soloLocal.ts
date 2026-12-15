/**
 * Control de acceso de /reportes*: SOLO desde un túnel SSH local (http://localhost:8080 -> 127.0.0.1:4321).
 * Función pura (sin variables de entorno ni estado): nada de configuración puede desactivarla por error.
 * Cualquier duda => false => el llamador responde 404 (no 403, para no revelar que la ruta existe).
 */

interface HeadersLike {
  get(name: string): string | null;
}

/** Si alguna de estas cabeceras existe, la petición pasó por un proxy: no es el túnel local. */
export const CABECERAS_PROXY = ['x-forwarded-for', 'x-forwarded-host', 'x-forwarded-proto', 'x-real-ip', 'forwarded', 'via', 'cf-connecting-ip'] as const;

const HOSTS_PERMITIDOS = new Set(['localhost', '127.0.0.1', '[::1]']);

/** Host sin puerto (en minúsculas), o null si el formato no es válido. */
export function hostSinPuerto(host: string | null): string | null {
  if (!host) return null;
  const h = host.trim().toLowerCase();
  const m = /^(\[[0-9a-f:.]+\]|[a-z0-9.\-]+)(?::(\d{1,5}))?$/.exec(h);
  return m ? m[1] : null;
}

function ipv4(s: string): number[] | null {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(s);
  if (!m) return null;
  const o = m.slice(1).map(Number);
  return o.every((n) => n >= 0 && n <= 255) ? o : null;
}

/** Loopback (127/8, ::1, ::ffff:127.x) o privada RFC1918 (10/8, 172.16/12, 192.168/16: incluye el bridge de Docker). */
export function ipOrigenPermitida(ip: string | null | undefined): boolean {
  if (!ip) return false;
  let s = ip.trim().toLowerCase();
  if (s === '::1') return true;
  if (s.startsWith('::ffff:')) s = s.slice(7); // IPv4 mapeada en IPv6
  const o = ipv4(s);
  if (!o) return false;
  const [a, b] = o;
  return a === 127 || a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}

export function accesoLocalPermitido(headers: HeadersLike, clientAddress: string | null | undefined): boolean {
  // a) Host exactamente localhost / 127.0.0.1 / [::1]
  const host = hostSinPuerto(headers.get('host'));
  if (!host || !HOSTS_PERMITIDOS.has(host)) return false;
  // b) ninguna cabecera de proxy
  for (const c of CABECERAS_PROXY) if (headers.get(c) !== null) return false;
  // c) IP de origen loopback / red privada
  return ipOrigenPermitida(clientAddress);
}

/** Respuesta 404 sin cuerpo y sin cache; null si el acceso está permitido. */
export function guardiaLocal(ctx: { request: Request; clientAddress?: string }): Response | null {
  let ip: string | undefined;
  try {
    ip = ctx.clientAddress;
  } catch {
    ip = undefined;
  }
  if (accesoLocalPermitido(ctx.request.headers, ip)) return null;
  return respuesta404();
}

export function respuesta404(): Response {
  return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}
