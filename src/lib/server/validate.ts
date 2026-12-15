import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';

// Elimina caracteres de control (evita inyección de cabeceras y basura en el mail) y recorta espacios
const limpio = (max: number, min = 1, minMsg = 'Completá este campo.') =>
  z
    .string()
    .transform((s) => s.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim())
    .pipe(z.string().min(min, minMsg).max(max, `Máximo ${max} caracteres.`));

const base = {
  nombre: limpio(100, 2, 'Ingresá tu nombre y apellido.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, 'El mail es demasiado largo.')
    .pipe(z.email('Ingresá un mail válido.')),
  telefono: limpio(30, 6, 'Ingresá un teléfono válido.').pipe(z.string().regex(/^[0-9+()\-.\s]+$/, 'Ingresá un teléfono válido (solo números, + y -).')),
  origen: z.string().max(200).optional().default(''),
};

export const contactoSchema = z.object({
  ...base,
  // El mensaje puede traer saltos de línea: solo se normalizan los caracteres de control raros
  consulta: z
    .string()
    .transform((s) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim())
    .pipe(z.string().min(3, 'Escribí tu consulta.').max(3000, 'Máximo 3000 caracteres.')),
});

export const trabajoSchema = z.object(base);

export type Contacto = z.infer<typeof contactoSchema>;
export type Trabajo = z.infer<typeof trabajoSchema>;

/** Primer mensaje de error por campo, para mostrar al usuario */
export function erroresPorCampo(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const k = String(issue.path[0] ?? 'form');
    if (!out[k]) out[k] = issue.message;
  }
  return out;
}

// ---- CV ----
const MAGIC: Record<string, number[]> = {
  pdf: [0x25, 0x50, 0x44, 0x46, 0x2d], // %PDF-
  doc: [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1], // OLE2
  docx: [0x50, 0x4b, 0x03, 0x04], // ZIP
};

export type CvError = 'vacio' | 'tamano' | 'tipo';
export interface CvValido {
  ext: 'pdf' | 'doc' | 'docx';
  nombreOriginal: string;
  bytes: Buffer;
}

/** Valida extensión, tamaño y firma real del archivo (magic bytes), no solo el nombre. */
export async function validarCv(file: File, maxBytes: number): Promise<{ ok: true; cv: CvValido } | { ok: false; error: CvError }> {
  if (!file || file.size === 0) return { ok: false, error: 'vacio' };
  if (file.size > maxBytes) return { ok: false, error: 'tamano' };
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!(ext in MAGIC)) return { ok: false, error: 'tipo' };
  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.length > maxBytes) return { ok: false, error: 'tamano' };
  const firma = MAGIC[ext];
  if (!firma.every((b, i) => bytes[i] === b)) return { ok: false, error: 'tipo' };
  const nombreOriginal = file.name.replace(/[\u0000-\u001f\u007f\\/:*?"<>|]/g, '_').slice(-120) || `cv.${ext}`;
  return { ok: true, cv: { ext: ext as CvValido['ext'], nombreOriginal, bytes } };
}

/** Guarda el CV fuera de /public con nombre aleatorio. Devuelve la ruta relativa a DATA_DIR. */
export async function guardarCv(dataDir: string, cv: CvValido): Promise<string> {
  const mes = new Date().toISOString().slice(0, 7);
  const rel = join('cv', mes, `${randomUUID()}.${cv.ext}`);
  await mkdir(join(dataDir, 'cv', mes), { recursive: true });
  await writeFile(join(dataDir, rel), cv.bytes, { mode: 0o600 });
  return rel.replace(/\\/g, '/');
}

export async function borrarCv(dataDir: string, rel: string) {
  await unlink(join(dataDir, rel)).catch(() => {});
}
