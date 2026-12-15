import type { APIContext } from 'astro';
import { config } from './config';
import { insertConsulta, setMailEstado, type Tipo } from './db';
import { enviarMail } from './mail';
import { clientIp, rateLimit } from './ratelimit';
import { borrarCv, contactoSchema, erroresPorCampo, guardarCv, trabajoSchema, validarCv, type CvValido } from './validate';

type Ctx = Pick<APIContext, 'request' | 'clientAddress'>;

const MENSAJES = {
  invalido: 'Revisá los datos ingresados.',
  limite: 'Hiciste varios envíos seguidos. Probá de nuevo en unos minutos.',
  grande: 'El archivo supera el tamaño máximo permitido.',
  tipo: 'El CV debe ser un archivo PDF, DOC o DOCX válido.',
  cvFalta: 'Adjuntá tu CV.',
  interno: 'No pudimos procesar tu mensaje. Probá de nuevo en unos minutos.',
} as const;

function responder(request: Request, status: number, body: Record<string, unknown>, extra: Record<string, string> = {}): Response {
  const quiereJson = request.headers.get('accept')?.includes('application/json');
  const headers = { 'Cache-Control': 'no-store', ...extra };
  if (quiereJson) return new Response(JSON.stringify(body), { status, headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8' } });
  // Sin JavaScript: redirección simple a una página de resultado
  const q = body.ok ? 'estado=ok' : `estado=error&motivo=${encodeURIComponent(String(body.error ?? MENSAJES.interno))}`;
  return new Response(null, { status: 303, headers: { ...headers, Location: `/enviado?${q}` } });
}

/** Lógica común de /api/contacto y /api/trabajo */
export async function procesar(ctx: Ctx, tipo: Tipo): Promise<Response> {
  const { request } = ctx;
  const c = config();
  const ip = clientIp(request, ctx.clientAddress, c.trustProxy);

  const rl = rateLimit(`${tipo}:${ip}`, c.rateMax, c.rateWindowMs);
  if (!rl.ok) return responder(request, 429, { ok: false, error: MENSAJES.limite }, { 'Retry-After': String(rl.retryAfter) });

  // Corte temprano por tamaño declarado (Caddy también limita el cuerpo)
  const limite = tipo === 'trabajo' ? c.maxCvBytes + 512 * 1024 : 64 * 1024;
  const declarado = Number(request.headers.get('content-length') ?? 0);
  if (declarado > limite) return responder(request, 413, { ok: false, error: MENSAJES.grande });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return responder(request, 400, { ok: false, error: MENSAJES.invalido });
  }

  // Honeypot: un humano nunca completa este campo. Se responde "éxito" sin guardar nada para no darle pistas al bot.
  if (String(form.get('website') ?? '').trim() !== '') return responder(request, 200, { ok: true });

  const crudo = Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === 'string')) as Record<string, string>;
  const parsed = (tipo === 'contacto' ? contactoSchema : trabajoSchema).safeParse(crudo);
  if (!parsed.success) {
    return responder(request, 400, { ok: false, error: MENSAJES.invalido, fields: erroresPorCampo(parsed.error) });
  }
  const datos = parsed.data as { nombre: string; email: string; telefono: string; origen: string; consulta?: string };

  let cv: CvValido | null = null;
  let cvPath: string | null = null;
  if (tipo === 'trabajo') {
    const archivo = form.get('cv');
    if (!(archivo instanceof File)) return responder(request, 400, { ok: false, error: MENSAJES.cvFalta, fields: { cv: MENSAJES.cvFalta } });
    const r = await validarCv(archivo, c.maxCvBytes);
    if (!r.ok) {
      const status = r.error === 'tamano' ? 413 : r.error === 'vacio' ? 400 : 415;
      const msg = r.error === 'tamano' ? `${MENSAJES.grande} (máximo ${Math.round(c.maxCvBytes / 1024 / 1024)} MB)` : r.error === 'vacio' ? MENSAJES.cvFalta : MENSAJES.tipo;
      return responder(request, status, { ok: false, error: msg, fields: { cv: msg } });
    }
    cv = r.cv;
  }

  let id: number;
  try {
    if (cv) cvPath = await guardarCv(c.dataDir, cv);
    id = insertConsulta({
      tipo,
      origen: datos.origen || null,
      nombre: datos.nombre,
      email: datos.email,
      telefono: datos.telefono,
      mensaje: datos.consulta ?? null,
      cvPath,
      cvNombreOriginal: cv?.nombreOriginal ?? null,
      cvBytes: cv?.bytes.length ?? null,
      ip,
      userAgent: (request.headers.get('user-agent') ?? '').slice(0, 300) || null,
    });
  } catch (err) {
    // Si no se pudo guardar, no se promete éxito: el usuario tiene que reintentar
    console.error('[formularios] no se pudo guardar la consulta:', err);
    if (cvPath) await borrarCv(c.dataDir, cvPath);
    return responder(request, 500, { ok: false, error: MENSAJES.interno });
  }

  // La consulta ya está a salvo en la base. Si el mail falla, se registra y igual se responde éxito.
  if (!c.mailEnabled) {
    setMailEstado(id, 'no_configurado');
    console.warn(`[formularios] consulta #${id} guardada pero el mail no está configurado (SMTP_HOST).`);
  } else {
    try {
      const enviado = await enviarMail({
        id,
        tipo,
        nombre: datos.nombre,
        email: datos.email,
        telefono: datos.telefono,
        mensaje: datos.consulta ?? null,
        origen: datos.origen || null,
        cv: cv ? { nombre: cv.nombreOriginal, bytes: cv.bytes } : null,
      });
      if (enviado) setMailEstado(id, 'enviado');
      else {
        setMailEstado(id, 'no_configurado');
        console.warn(`[formularios] consulta #${id} guardada pero no hay casilla destino (MAIL_TO / MAIL_TO_*).`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`[formularios] consulta #${id} guardada pero falló el envío del mail:`, msg);
      setMailEstado(id, 'error', msg);
    }
  }

  return responder(request, 200, { ok: true });
}
