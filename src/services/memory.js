// Memoria conversacional persistente por JID de WhatsApp.
// Guarda el registro completo en JSONL y recupera contexto reciente + coincidencias léxicas.
import fs from 'fs';
import path from 'path';
import { createHash } from 'crypto';
import { ROOT } from '../paths.js';
import { readJson, writeJsonAtomic } from '../utils/json-store.js';

const DIR = path.join(ROOT, 'data', 'memory');
const CHATS_DIR = path.join(DIR, 'chats');
const SETTINGS_FILE = path.join(DIR, 'settings.json');
const MAX_CHAT_BYTES = 20 * 1024 * 1024;
const RECENT_LIMIT = 12;
const MATCH_LIMIT = 4;
const MAX_CONTEXT_CHARS = 14_000;

const hashJid = (jid) => createHash('sha256').update(String(jid)).digest('hex');
const fileFor = (jid) => path.join(CHATS_DIR, `${hashJid(jid)}.jsonl`);

function settings() {
  const value = readJson(SETTINGS_FILE, {});
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

export function isMemoryEnabled(jid) {
  return settings()[jid] === true;
}

export function setMemoryEnabled(jid, enabled) {
  if (typeof jid !== 'string' || !jid) throw new TypeError('JID inválido');
  const data = settings();
  data[jid] = Boolean(enabled);
  writeJsonAtomic(SETTINGS_FILE, data);
  return Boolean(enabled);
}

export function appendMemoryEntry(jid, { role = 'user', content, speaker = null } = {}) {
  if (!isMemoryEnabled(jid) || typeof content !== 'string' || !content.trim()) return false;
  if (!['user', 'assistant'].includes(role)) throw new TypeError('Rol de memoria inválido');
  const file = fileFor(jid);
  fs.mkdirSync(CHATS_DIR, { recursive: true, mode: 0o700 });
  let size = 0;
  try { size = fs.statSync(file).size; } catch {}
  const entry = {
    role,
    content: content.trim().slice(0, 12_000),
    speaker: typeof speaker === 'string' ? speaker.slice(0, 80) : null,
    at: Date.now()
  };
  const line = `${JSON.stringify(entry)}\n`;
  if (size + Buffer.byteLength(line) > MAX_CHAT_BYTES) return false;
  fs.appendFileSync(file, line, { encoding: 'utf8', mode: 0o600 });
  try { fs.chmodSync(file, 0o600); } catch {}
  return true;
}

function readEntries(jid) {
  const file = fileFor(jid);
  try {
    return fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).flatMap((line) => {
      try {
        const item = JSON.parse(line);
        if (!['user', 'assistant'].includes(item.role) || typeof item.content !== 'string') return [];
        return [{ role: item.role, content: item.content, speaker: item.speaker || null, at: Number(item.at) || 0 }];
      } catch { return []; }
    });
  } catch { return []; }
}

function terms(text) {
  return String(text || '').toLocaleLowerCase('es-MX')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .match(/[a-z0-9]{3,}/g) || [];
}

// Recupera el contexto reciente y algunos mensajes antiguos relacionados con la pregunta.
// El registro completo permanece en disco; solo una selección acotada se envía al modelo.
export function getMemoryHistory(jid, query = '', excludeLatest = false) {
  if (!isMemoryEnabled(jid)) return [];
  const entries = readEntries(jid);
  const end = Math.max(0, entries.length - (excludeLatest ? 1 : 0));
  if (!end) return [];
  const recentStart = Math.max(0, end - RECENT_LIMIT);
  const selected = new Set();
  for (let i = recentStart; i < end; i++) selected.add(i);

  const queryTerms = [...new Set(terms(query))];
  if (queryTerms.length) {
    const scored = [];
    for (let i = 0; i < recentStart; i++) {
      const contentTerms = new Set(terms(entries[i].content));
      const score = queryTerms.reduce((sum, term) => sum + (contentTerms.has(term) ? 1 : 0), 0);
      if (score > 0) scored.push({ index: i, score });
    }
    scored.sort((a, b) => b.score - a.score || b.index - a.index);
    for (const item of scored.slice(0, MATCH_LIMIT)) selected.add(item.index);
  }

  const ordered = [...selected].sort((a, b) => a - b).map((i) => entries[i]);
  const result = [];
  let chars = 0;
  for (const entry of ordered.reverse()) {
    const content = entry.role === 'user' && entry.speaker
      ? `[${entry.speaker}]: ${entry.content}`
      : entry.content;
    if (chars + content.length > MAX_CONTEXT_CHARS) continue;
    result.unshift({ role: entry.role, content });
    chars += content.length;
  }
  return result;
}

export function memoryStats(jid) {
  const file = fileFor(jid);
  let bytes = 0;
  try { bytes = fs.statSync(file).size; } catch {}
  return { enabled: isMemoryEnabled(jid), entries: readEntries(jid).length, bytes };
}

export function clearMemory(jid) {
  const file = fileFor(jid);
  try { fs.rmSync(file, { force: true }); } catch {}
  try { fs.rmSync(summaryFile(jid), { force: true }); } catch {}
  return true;
}

// Resumen corto del chat, actualizado por src/services/resumen.js. Se guarda aparte de los mensajes.
const SUMMARY_DIR = path.join(DIR, 'resumenes');
const summaryFile = (jid) => path.join(SUMMARY_DIR, `${hashJid(jid)}.json`);

export function getResumen(jid) {
  if (!isMemoryEnabled(jid)) return null;
  const data = readJson(summaryFile(jid), null);
  return data && typeof data.texto === 'string' && Number.isFinite(data.hasta) ? data : null;
}

export function saveResumen(jid, texto, hasta) {
  fs.mkdirSync(SUMMARY_DIR, { recursive: true, mode: 0o700 });
  writeJsonAtomic(summaryFile(jid), { texto: String(texto).slice(0, 2000), hasta, actualizado: Date.now() });
  return true;
}

export function totalMensajes(jid) {
  return readEntries(jid).length;
}

export function mensajesDesde(jid, inicio, limite = 60) {
  return readEntries(jid).slice(inicio).slice(-limite);
}
