/** Lectura de consultas para /reportes. SOLO LECTURA: la base se abre con readonly y nunca se crean tablas ni se escribe. */
import Database from 'better-sqlite3';
import { existsSync, realpathSync, statSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { config } from './config';

export interface Consulta {
  id: number;
  created_at: string;
  tipo: 'contacto' | 'trabajo';
  origen: string | null;
  nombre: string;
  email: string;
  telefono: string;
  mensaje: string | null;
  cv_path: string | null;
  cv_nombre_original: string | null;
  cv_bytes: number | null;
  ip: string | null;
  user_agent: string | null;
  mail_estado: 'pendiente' | 'enviado' | 'error' | 'no_configurado';
  mail_error: string | null;
  mail_enviado_at: string | null;
}

export const TIPOS = ['contacto', 'trabajo'] as const;
export const ESTADOS = ['pendiente', 'enviado', 'error', 'no_configurado'] as const;
export const POR_PAGINA = 50;
export const TZ = 'America/Argentina/Cordoba';

export function abrirSoloLectura(): Database.Database | null {
  const archivo = join(config().dataDir, 'saludrenal.db');
  if (!existsSync(archivo)) return null;
  try {
    const d = new Database(archivo, { readonly: true, fileMustExist: true });
    d.pragma('busy_timeout = 5000');
    d.pragma('query_only = ON');
    return d;
  } catch {
    return null;
  }
}

/** Ejecuta fn con una conexión de solo lectura y la cierra siempre. Con base inexistente devuelve `vacio`. */
export function conDb<T>(fn: (d: Database.Database) => T, vacio: T): T {
  const d = abrirSoloLectura();
  if (!d) return vacio;
  try {
    return fn(d);
  } finally {
    d.close();
  }
}

// ---------- Filtros ----------
export interface Filtros {
  tipo: string;
  origen: string;
  mail_estado: string;
  desde: string;
  hasta: string;
  q: string;
}

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

export function leerFiltros(sp: URLSearchParams): Filtros {
  const t = (k: string, max = 200) => (sp.get(k) ?? '').trim().slice(0, max);
  const tipo = t('tipo');
  const estado = t('mail_estado');
  const fecha = (k: string) => {
    const v = t(k, 10);
    return FECHA.test(v) && !Number.isNaN(Date.parse(v + 'T00:00:00Z')) ? v : '';
  };
  return {
    tipo: (TIPOS as readonly string[]).includes(tipo) ? tipo : '',
    origen: t('origen'),
    mail_estado: (ESTADOS as readonly string[]).includes(estado) ? estado : '',
    desde: fecha('desde'),
    hasta: fecha('hasta'),
    q: t('q', 100),
  };
}

// Argentina no tiene horario de verano: UTC-3 fijo. Un día local va de 03:00Z a 03:00Z del día siguiente.
function inicioDiaUtc(fecha: string, sumarDias = 0): string {
  const d = new Date(`${fecha}T03:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + sumarDias);
  return d.toISOString();
}

/** Arma el WHERE con parámetros enlazados (nunca se interpola un valor del usuario en el SQL). */
export function armarWhere(f: Filtros): { sql: string; params: (string | number)[] } {
  const cond: string[] = [];
  const params: (string | number)[] = [];
  if (f.tipo) { cond.push('tipo = ?'); params.push(f.tipo); }
  if (f.origen) { cond.push('origen = ?'); params.push(f.origen); }
  if (f.mail_estado) { cond.push('mail_estado = ?'); params.push(f.mail_estado); }
  if (f.desde) { cond.push('created_at >= ?'); params.push(inicioDiaUtc(f.desde)); }
  if (f.hasta) { cond.push('created_at < ?'); params.push(inicioDiaUtc(f.hasta, 1)); }
  if (f.q) {
    const like = '%' + f.q.replace(/[\\%_]/g, '\\$&') + '%';
    cond.push("(nombre LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\' OR telefono LIKE ? ESCAPE '\\' OR mensaje LIKE ? ESCAPE '\\')");
    params.push(like, like, like, like);
  }
  return { sql: cond.length ? 'WHERE ' + cond.join(' AND ') : '', params };
}

export function listar(f: Filtros, pagina: number) {
  return conDb(
    (d) => {
      const w = armarWhere(f);
      const total = (d.prepare(`SELECT COUNT(*) AS n FROM consultas ${w.sql}`).get(...w.params) as { n: number }).n;
      const paginas = Math.max(1, Math.ceil(total / POR_PAGINA));
      const p = Math.min(Math.max(1, pagina), paginas);
      const filas = d
        .prepare(`SELECT * FROM consultas ${w.sql} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`)
        .all(...w.params, POR_PAGINA, (p - 1) * POR_PAGINA) as Consulta[];
      return { filas, total, paginas, pagina: p };
    },
    { filas: [] as Consulta[], total: 0, paginas: 1, pagina: 1 },
  );
}

export function todas(f: Filtros): Consulta[] {
  return conDb((d) => {
    const w = armarWhere(f);
    return d.prepare(`SELECT * FROM consultas ${w.sql} ORDER BY created_at DESC, id DESC`).all(...w.params) as Consulta[];
  }, []);
}

export function porId(id: number): Consulta | null {
  return conDb((d) => (d.prepare('SELECT * FROM consultas WHERE id = ?').get(id) as Consulta | undefined) ?? null, null);
}

export function contadores() {
  return conDb(
    (d) =>
      d
        .prepare(
          `SELECT COUNT(*) AS total,
                  COALESCE(SUM(tipo = 'contacto'), 0) AS contacto,
                  COALESCE(SUM(tipo = 'trabajo'), 0) AS trabajo,
                  COALESCE(SUM(mail_estado = 'error'), 0) AS error
           FROM consultas`,
        )
        .get() as { total: number; contacto: number; trabajo: number; error: number },
    { total: 0, contacto: 0, trabajo: 0, error: 0 },
  );
}

export function origenesDistintos(): string[] {
  return conDb((d) => (d.prepare("SELECT DISTINCT origen FROM consultas WHERE origen IS NOT NULL AND origen <> '' ORDER BY origen").all() as { origen: string }[]).map((r) => r.origen), []);
}

/** id numérico estricto (solo dígitos) o null */
export function parseId(s: string | undefined): number | null {
  if (!s || !/^\d{1,12}$/.test(s)) return null;
  const n = Number(s);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

// ---------- Formato ----------
const fmtFecha = new Intl.DateTimeFormat('es-AR', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });

export function fechaAr(iso: string | null, conSegundos = false): string {
  if (!iso) return '';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  const p = Object.fromEntries(fmtFecha.formatToParts(dt).map((x) => [x.type, x.value]));
  return `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}${conSegundos ? ':' + p.second : ''}`;
}

export function hoyAr(): string {
  const p = Object.fromEntries(fmtFecha.formatToParts(new Date()).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}

const PAGINAS: Record<string, string> = {
  index: 'Home',
  'servicio-tecnico': 'Servicio técnico',
  'trabaja-con-nosotros': 'Trabajá con nosotros',
  dialisis: 'Diálisis',
  cirugia: 'Cirugía',
  'dispositivos-medicos': 'Dispositivos médicos',
  'division-hospitalaria': 'División hospitalaria',
  'equipos-medicos': 'Equipos médicos',
  hemoterapia: 'Hemoterapia',
  medicamentos: 'Medicamentos',
  ut: 'UT',
};

export function origenLegible(origen: string | null): string {
  if (!origen) return '—';
  let ruta = origen;
  try {
    ruta = new URL(origen, 'http://x').pathname;
  } catch {}
  const slug = ruta.replace(/^\/+|\/+$/g, '').replace(/\.html$/i, '') || 'index';
  if (PAGINAS[slug]) return PAGINAS[slug];
  const txt = slug.replace(/[-_/]+/g, ' ');
  return (txt.charAt(0).toUpperCase() + txt.slice(1)).slice(0, 60);
}

export const ESTADO_TXT: Record<string, string> = { pendiente: 'Pendiente', enviado: 'Enviado', error: 'Error', no_configurado: 'No configurado' };
export const TIPO_TXT: Record<string, string> = { contacto: 'Contacto', trabajo: 'Trabajo' };

// ---------- CSV ----------
/** Celda CSV (separador ;): neutraliza fórmulas y escapa comillas. */
export function celdaCsv(v: unknown): string {
  let s = v === null || v === undefined ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

export function aCsv(filas: Consulta[]): string {
  const cab = ['ID', 'Fecha (hora Argentina)', 'Tipo', 'Página de origen', 'Origen (ruta)', 'Nombre', 'Email', 'Teléfono', 'Mensaje', 'Estado del mail', 'Error del mail', 'Tiene CV', 'Archivo del CV', 'IP'];
  const lineas = [cab.map(celdaCsv).join(';')];
  for (const c of filas) {
    lineas.push(
      [c.id, fechaAr(c.created_at, true), TIPO_TXT[c.tipo] ?? c.tipo, origenLegible(c.origen), c.origen, c.nombre, c.email, c.telefono, c.mensaje, ESTADO_TXT[c.mail_estado] ?? c.mail_estado, c.mail_error, c.cv_path ? 'Sí' : 'No', c.cv_nombre_original, c.ip]
        .map(celdaCsv)
        .join(';'),
    );
  }
  return '﻿' + lineas.join('\r\n') + '\r\n';
}

// ---------- CV ----------
/** Ruta absoluta del CV solo si queda DENTRO de DATA_DIR/cv y es un archivo existente; si no, null. */
export function rutaCvSegura(cvPath: string | null): string | null {
  if (!cvPath || cvPath.includes('\0')) return null;
  const base = resolve(config().dataDir, 'cv');
  const destino = resolve(config().dataDir, cvPath);
  if (!destino.startsWith(base + sep)) return null;
  try {
    if (!statSync(destino).isFile()) return null;
    // Resolver symlinks y revalidar el prefijo
    const real = realpathSync(destino);
    const realBase = realpathSync(base);
    if (!real.startsWith(realBase + sep)) return null;
    return real;
  } catch {
    return null;
  }
}

export function contentTypeCv(nombre: string): string {
  const ext = nombre.split('.').pop()?.toLowerCase();
  if (ext === 'pdf') return 'application/pdf';
  if (ext === 'doc') return 'application/msword';
  if (ext === 'docx') return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  return 'application/octet-stream';
}

export function nombreDescarga(c: Consulta): { ascii: string; utf8: string } {
  const ext = (c.cv_path ?? '').split('.').pop()?.toLowerCase() ?? 'pdf';
  let n = (c.cv_nombre_original ?? '').replace(/[\u0000-\u001f\u007f\\/:*?"<>|]/g, '_').replace(/^\.+/, '').trim().slice(-120);
  if (!n) n = `cv-${c.id}.${ext}`;
  const ascii = n.normalize('NFKD').replace(/[^\x20-\x7e]/g, '').replace(/[%";\\]/g, '_') || `cv-${c.id}.${ext}`;
  return { ascii, utf8: encodeURIComponent(n).replace(/['()*]/g, (ch) => '%' + ch.charCodeAt(0).toString(16).toUpperCase()) };
}

export const CABECERAS_BASE = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } as const;
