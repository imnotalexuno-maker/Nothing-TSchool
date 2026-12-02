// Perfil por persona en data/users.json: nivel, uso, contadores y consultas de IA del día.
import fs from 'fs';
import path from 'path';
import { ROOT } from '../paths.js';
import { todayISO } from '../domain/time.js';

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
  fs.renameSync(tmp, FILE); // escritura atómica
}

// Cambia los datos de una persona y guarda. Devuelve el perfil actualizado.
function update(num, change) {
  const db = load();
  const profile = db[num] || {};
  change(profile);
  db[num] = profile;
  save(db);
  return profile;
}

export const hasProfile = (num) => Boolean(load()[num]);
export const getLevel = (num) => load()[num]?.level || null;

export function setLevel(num, level) {
  update(num, (p) => { p.level = level || null; });
}

// Cuenta un comando usado y registra el primer día y la última vez.
export function touch(num) {
  update(num, (p) => {
    p.firstSeen = p.firstSeen || todayISO();
    p.lastSeen = new Date().toISOString();
    p.commands = (p.commands || 0) + 1;
  });
}

// Suma 1 a un contador histórico (por ejemplo, "stickers").
export function bump(num, key) {
  update(num, (p) => { p[key] = (p[key] || 0) + 1; });
}

// Cuenta una consulta de IA si queda cupo del día. Devuelve { ok, used, limit }.
export function consumeAI(num, limit) {
  const today = todayISO();
  let result = { ok: false, used: 0, limit };
  update(num, (p) => {
    const usage = p.usage?.day === today ? p.usage : { day: today, count: 0 };
    if (usage.count >= limit) {
      result = { ok: false, used: usage.count, limit };
      return;
    }
    usage.count += 1;
    p.usage = usage;
    p.totalAI = (p.totalAI || 0) + 1;
    result = { ok: true, used: usage.count, limit };
  });
  return result;
}

// Devuelve una consulta que falló (por ejemplo, la API no respondió). No cuenta contra el cupo.
export function refundAI(num) {
  const today = todayISO();
  update(num, (p) => {
    if (p.usage?.day === today && p.usage.count > 0) p.usage.count -= 1;
    if (p.totalAI > 0) p.totalAI -= 1;
  });
}

export function getProfile(num) {
  const p = load()[num] || {};
  return {
    level: p.level || null,
    firstSeen: p.firstSeen || null,
    lastSeen: p.lastSeen || null,
    commands: p.commands || 0,
    totalAI: p.totalAI || 0,
    stickers: p.stickers || 0,
    usageToday: p.usage?.day === todayISO() ? p.usage.count : 0
  };
}
