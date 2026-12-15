import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { config } from './config';

export type Tipo = 'contacto' | 'trabajo';
export type MailEstado = 'pendiente' | 'enviado' | 'error' | 'no_configurado';

export interface NuevaConsulta {
  tipo: Tipo;
  origen: string | null;
  nombre: string;
  email: string;
  telefono: string;
  mensaje: string | null;
  cvPath: string | null;
  cvNombreOriginal: string | null;
  cvBytes: number | null;
  ip: string | null;
  userAgent: string | null;
}

let db: Database.Database | undefined;

/** Abre (y crea si hace falta) la base en DATA_DIR/saludrenal.db */
export function getDb() {
  if (db) return db;
  const dir = config().dataDir;
  mkdirSync(dir, { recursive: true });
  const d = new Database(join(dir, 'saludrenal.db'));
  d.pragma('journal_mode = WAL');
  d.pragma('busy_timeout = 5000');
  d.pragma('foreign_keys = ON');
  d.exec(`
    CREATE TABLE IF NOT EXISTS consultas (
      id                  INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at          TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
      tipo                TEXT    NOT NULL CHECK (tipo IN ('contacto','trabajo')),
      origen              TEXT,
      nombre              TEXT    NOT NULL,
      email               TEXT    NOT NULL,
      telefono            TEXT    NOT NULL,
      mensaje             TEXT,
      cv_path             TEXT,
      cv_nombre_original  TEXT,
      cv_bytes            INTEGER,
      ip                  TEXT,
      user_agent          TEXT,
      mail_estado         TEXT    NOT NULL DEFAULT 'pendiente'
                          CHECK (mail_estado IN ('pendiente','enviado','error','no_configurado')),
      mail_error          TEXT,
      mail_enviado_at     TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_consultas_created ON consultas (created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_consultas_tipo ON consultas (tipo, created_at DESC);
  `);
  db = d;
  return d;
}

export function insertConsulta(c: NuevaConsulta): number {
  const r = getDb()
    .prepare(
      `INSERT INTO consultas (tipo, origen, nombre, email, telefono, mensaje, cv_path, cv_nombre_original, cv_bytes, ip, user_agent)
       VALUES (@tipo, @origen, @nombre, @email, @telefono, @mensaje, @cvPath, @cvNombreOriginal, @cvBytes, @ip, @userAgent)`,
    )
    .run(c);
  return Number(r.lastInsertRowid);
}

export function setMailEstado(id: number, estado: MailEstado, error?: string) {
  getDb()
    .prepare(
      `UPDATE consultas SET mail_estado = ?, mail_error = ?, mail_enviado_at = CASE WHEN ? = 'enviado' THEN strftime('%Y-%m-%dT%H:%M:%fZ','now') ELSE NULL END WHERE id = ?`,
    )
    .run(estado, error ? error.slice(0, 500) : null, estado, id);
}

export function pingDb(): boolean {
  return getDb().prepare('SELECT 1 AS ok').get() !== undefined;
}
