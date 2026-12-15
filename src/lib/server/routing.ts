/**
 * Ruteo de destinatarios. Sin dependencias de Astro para poder probarlo solo.
 *
 * Orden de decisión (la primera que tenga casillas gana):
 *   1. Postulaciones (tipo "trabajo")        -> MAIL_TO_TRABAJO
 *   2. Página desde donde se envió (origen)  -> MAIL_TO_<PAGINA>   ej. /servicio-tecnico -> MAIL_TO_SERVICIO_TECNICO
 *   3. Por defecto                           -> MAIL_TO
 * MAIL_BCC (opcional) recibe copia oculta de TODO, sea cual sea el destino.
 * Cada variable admite varias casillas separadas por coma.
 */

export type Env = Record<string, string | undefined>;

const lista = (v: string | undefined) =>
  (v ?? '')
    .split(/[,;]/)
    .map((s) => s.trim())
    .filter((s) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(s));

/**
 * "/servicio-tecnico" o "/servicio-tecnico.html" -> "SERVICIO_TECNICO".
 * El sitio se compila con build.format = 'file', así que el formulario manda "/pagina.html".
 * Devuelve '' si no es una ruta simple (el campo lo manda el navegador, no se confía).
 */
export function slugOrigen(origen: string | null | undefined): string {
  const m = /^\/([a-z0-9-]{1,40})(?:\.html)?\/?$/.exec((origen ?? '').trim().toLowerCase());
  return m ? m[1].replace(/-/g, '_').toUpperCase() : '';
}

export interface Destinos {
  to: string[];
  bcc: string[];
  /** Con qué regla se eligió, solo para el log: "MAIL_TO_SERVICIO_TECNICO", "MAIL_TO"... */
  regla: string;
}

export function resolverDestinos(tipo: 'contacto' | 'trabajo', origen: string | null | undefined, env: Env): Destinos {
  const slug = slugOrigen(origen);
  const candidatas = [tipo === 'trabajo' ? 'MAIL_TO_TRABAJO' : '', slug && tipo === 'contacto' ? `MAIL_TO_${slug}` : '', 'MAIL_TO'].filter(Boolean);
  for (const nombre of candidatas) {
    const to = lista(env[nombre]);
    if (to.length) return { to, bcc: lista(env.MAIL_BCC).filter((b) => !to.includes(b)), regla: nombre };
  }
  return { to: [], bcc: [], regla: 'sin destinatarios' };
}
