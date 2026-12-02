// Recordatorios: se guardan en data/reminders.json para sobrevivir reinicios y se envían a su hora.
// Si el bot no está conectado a la hora, se reintenta cada minuto (hasta 5 veces).
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { ROOT } from '../paths.js';

const DIR = path.join(ROOT, 'data');
const FILE = path.join(DIR, 'reminders.json');
const MAX_DELAY = 2_147_483_647; // límite de setTimeout
const RETRY_MS = 60_000;
const MAX_ATTEMPTS = 5;

const timers = new Map();
let sender = null; // (jid, texto, menciones) => Promise

function load() {
  try {
    const list = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function save(list) {
  fs.mkdirSync(DIR, { recursive: true, mode: 0o700 });
  const tmp = `${FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(list, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, FILE);
}

export const countReminders = (num) => load().filter((r) => r.num === num).length;
export const listReminders = (num) => load().filter((r) => r.num === num).sort((a, b) => a.at - b.at);

export function addReminder({ num, jid, minutes, text }) {
  const reminder = {
    id: crypto.randomBytes(3).toString('hex'),
    num, jid, text,
    at: Date.now() + minutes * 60_000,
    attempts: 0
  };
  const list = load();
  list.push(reminder);
  save(list);
  schedule(reminder);
  return reminder;
}

export function cancelReminder(num, id) {
  const list = load();
  const target = list.find((r) => r.num === num && r.id === id);
  if (!target) return false;
  save(list.filter((r) => r !== target));
  clearTimeout(timers.get(id));
  timers.delete(id);
  return true;
}

// Se llama al conectarse (y en cada reconexión): deja el envío listo y programa los pendientes.
export function startReminders(send) {
  sender = send;
  // Los que ya fallaron (sin conexión) se envían ahora que hay conexión.
  for (const r of load()) schedule(r.attempts > 0 ? { ...r, at: Date.now() } : r);
}

function schedule(r) {
  clearTimeout(timers.get(r.id));
  const delay = Math.min(Math.max(0, r.at - Date.now()), MAX_DELAY);
  timers.set(r.id, setTimeout(() => fire(r.id), delay));
}

async function fire(id) {
  timers.delete(id);
  const r = load().find((x) => x.id === id);
  if (!r) return;
  try {
    if (!sender) throw new Error('sin conexión');
    await sender(r.jid, `⏰ @${r.num} Recordatorio: ${r.text}`, [`${r.num}@s.whatsapp.net`]);
    save(load().filter((x) => x.id !== id));
  } catch {
    const list = load();
    const idx = list.findIndex((x) => x.id === id);
    if (idx < 0) return;
    const retry = list[idx];
    retry.attempts = (retry.attempts || 0) + 1;
    if (retry.attempts >= MAX_ATTEMPTS) list.splice(idx, 1);
    else retry.at = Date.now() + RETRY_MS;
    save(list);
    if (retry.attempts < MAX_ATTEMPTS) schedule(retry);
  }
}
