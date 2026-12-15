import { getSecret } from 'astro:env/server';
import { resolve } from 'node:path';

const num = (v: string | undefined, def: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : def;
};

/** Configuración leída en cada uso (variables de entorno en tiempo de ejecución). Ver .env.example */
export function config() {
  const port = num(getSecret('SMTP_PORT'), 587);
  const host = getSecret('SMTP_HOST')?.trim() || '';
  const user = getSecret('SMTP_USER')?.trim() || '';
  const mailTo = (getSecret('MAIL_TO') || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    smtp: {
      host,
      port,
      // 465 = TLS implícito; 587/25 = STARTTLS (secure=false)
      secure: (getSecret('SMTP_SECURE') ?? String(port === 465)).toLowerCase() === 'true',
      user,
      pass: getSecret('SMTP_PASS') || '',
    },
    mailTo,
    mailFrom: getSecret('MAIL_FROM')?.trim() || user,
    /** El correo solo se intenta si hay servidor y destinatario; si no, igual se guarda en la base */
    mailEnabled: Boolean(host && mailTo.length > 0),
    dataDir: resolve(getSecret('DATA_DIR')?.trim() || './data'),
    trustProxy: (getSecret('TRUST_PROXY') ?? 'false').toLowerCase() === 'true',
    maxCvBytes: Math.round(num(getSecret('MAX_CV_MB'), 5) * 1024 * 1024),
    rateMax: Math.round(num(getSecret('RATE_LIMIT_MAX'), 8)),
    rateWindowMs: Math.round(num(getSecret('RATE_LIMIT_WINDOW_MIN'), 10) * 60_000),
  };
}
