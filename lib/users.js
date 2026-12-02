// Datos por persona: nivel educativo y consultas de IA del día. Se guardan en data/users.json.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { todayISO } from './time.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'data');
const FILE = path.join(DIR, 'users.json');

function load() {
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf8'));
  } catch {
    return {};
  }
}

function save(db) {
  fs.mkdirSync(DIR, { recursive: true, mode: 0o700 });
  const tmp = `${FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, FILE);
}

export function getLevel(num) {
  return load()[num]?.level || null;
}

export function setLevel(num, level) {
  const db = load();
  db[num] = { ...(db[num] || {}), level: level || null };
  save(db);
}

// Cuenta una consulta de IA si queda cupo. Devuelve { ok, used, limit }.
export function consumeAI(num, limit) {
  const db = load();
  const today = todayISO();
  const entry = db[num]?.usage?.day === today ? db[num].usage : { day: today, count: 0 };
  if (entry.count >= limit) return { ok: false, used: entry.count, limit };
  entry.count += 1;
  db[num] = { ...(db[num] || {}), usage: entry };
  save(db);
  return { ok: true, used: entry.count, limit };
}

export function usageToday(num) {
  const u = load()[num]?.usage;
  return u?.day === todayISO() ? u.count : 0;
}
