import nodemailer, { type Transporter } from 'nodemailer';
import { config } from './config';
import type { Tipo } from './db';

let transporter: Transporter | undefined;
let key = '';

function getTransporter() {
  const { smtp } = config();
  const k = JSON.stringify(smtp);
  if (!transporter || k !== key) {
    key = k;
    transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: smtp.user ? { user: smtp.user, pass: smtp.pass } : undefined,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
  }
  return transporter;
}

/** Escapa HTML: el contenido del usuario nunca se inserta sin escapar en el mail */
export const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export interface MailData {
  id: number;
  tipo: Tipo;
  nombre: string;
  email: string;
  telefono: string;
  mensaje?: string | null;
  origen?: string | null;
  cv?: { nombre: string; bytes: Buffer } | null;
}

/** Devuelve false si no hay ninguna casilla destino configurada para esta consulta (no se envía nada). */
export async function enviarMail(d: MailData): Promise<boolean> {
  const c = config();
  const dest = c.destinos(d.tipo, d.origen);
  if (dest.to.length === 0) return false;
  const esCv = d.tipo === 'trabajo';
  const asunto = `${esCv ? 'Nuevo CV' : 'Nueva consulta web'} - ${d.nombre}`.slice(0, 150);
  const filas: [string, string][] = [
    ['Nombre', d.nombre],
    ['Mail', d.email],
    ['Teléfono', d.telefono],
    ...(d.mensaje ? ([['Consulta', d.mensaje]] as [string, string][]) : []),
    ...(d.origen ? ([['Enviado desde', d.origen]] as [string, string][]) : []),
    ['Referencia', `#${d.id}`],
  ];
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#111">
<h2 style="color:#0d519b;margin:0 0 12px">${esCv ? 'Nuevo CV recibido' : 'Nueva consulta desde la web'}</h2>
<table cellpadding="6" style="border-collapse:collapse">${filas
    .map(([k, v]) => `<tr><td style="font-weight:bold;vertical-align:top">${esc(k)}</td><td style="white-space:pre-wrap">${esc(v)}</td></tr>`)
    .join('')}</table>
${d.cv ? `<p>El CV viene adjunto (${esc(d.cv.nombre)}).</p>` : ''}
<p style="color:#666;font-size:12px">Podés responder directamente a este mail para contestarle a ${esc(d.nombre)}.</p></div>`;
  const text = filas.map(([k, v]) => `${k}: ${v}`).join('\n') + (d.cv ? `\n\nCV adjunto: ${d.cv.nombre}` : '');

  await getTransporter().sendMail({
    from: c.mailFrom,
    to: dest.to,
    bcc: dest.bcc.length ? dest.bcc : undefined,
    replyTo: { name: d.nombre.replace(/[<>"]/g, ''), address: d.email },
    subject: asunto,
    text,
    html,
    attachments: d.cv ? [{ filename: d.cv.nombre, content: d.cv.bytes }] : undefined,
  });
  console.info(`[formularios] consulta #${d.id} enviada por mail (${dest.regla}) a ${dest.to.length} casilla(s)`);
  return true;
}
