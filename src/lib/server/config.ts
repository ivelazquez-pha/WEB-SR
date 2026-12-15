import { getSecret } from 'astro:env/server';
import { resolve } from 'node:path';
import { resolverDestinos, slugOrigen, type Destinos } from './routing';

const num = (v: string | undefined, def: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : def;
};

/** Configuración leída en cada uso (variables de entorno en tiempo de ejecución). Ver .env.example */
export function config() {
  const port = num(getSecret('SMTP_PORT'), 587);
  const host = getSecret('SMTP_HOST')?.trim() || '';
  const user = getSecret('SMTP_USER')?.trim() || '';
  return {
    smtp: {
      host,
      port,
      // 465 = TLS implícito; 587/25 = STARTTLS (secure=false)
      secure: (getSecret('SMTP_SECURE') ?? String(port === 465)).toLowerCase() === 'true',
      user,
      pass: getSecret('SMTP_PASS') || '',
    },
    mailFrom: getSecret('MAIL_FROM')?.trim() || user,
    /** Casillas según tipo y página de origen (ver routing.ts). Las variables MAIL_TO_* se leen en cada envío. */
    destinos: (tipo: 'contacto' | 'trabajo', origen?: string | null): Destinos =>
      resolverDestinos(tipo, origen, {
        MAIL_TO: getSecret('MAIL_TO'),
        MAIL_BCC: getSecret('MAIL_BCC'),
        MAIL_TO_TRABAJO: getSecret('MAIL_TO_TRABAJO'),
        [`MAIL_TO_${slugOrigen(origen)}`]: slugOrigen(origen) ? getSecret(`MAIL_TO_${slugOrigen(origen)}`) : undefined,
      }),
    /** El correo solo se intenta si hay servidor SMTP; los destinatarios se resuelven por consulta. Si no, igual se guarda en la base */
    mailEnabled: Boolean(host),
    dataDir: resolve(getSecret('DATA_DIR')?.trim() || './data'),
    trustProxy: (getSecret('TRUST_PROXY') ?? 'false').toLowerCase() === 'true',
    maxCvBytes: Math.round(num(getSecret('MAX_CV_MB'), 5) * 1024 * 1024),
    rateMax: Math.round(num(getSecret('RATE_LIMIT_MAX'), 8)),
    rateWindowMs: Math.round(num(getSecret('RATE_LIMIT_WINDOW_MIN'), 10) * 60_000),
  };
}
