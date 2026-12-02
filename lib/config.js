// Configuración del bot: solo la lista de admins extra. El prefijo es siempre "/".
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'data');
const FILE = path.join(DIR, 'config.json');
const NUM_RE = /^\d{8,15}$/;

let state = { admins: [] };

export function load() {
  try {
    const raw = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    state = { admins: Array.isArray(raw.admins) ? raw.admins.filter((n) => NUM_RE.test(n)) : [] };
  } catch {
    state = { admins: [] };
  }
  return state;
}

function save() {
  fs.mkdirSync(DIR, { recursive: true, mode: 0o700 });
  const tmp = `${FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, FILE); // escritura atómica
}

export const get = () => state;

export function addAdmin(n) {
  if (!NUM_RE.test(n) || state.admins.includes(n)) return false;
  state.admins.push(n);
  save();
  return true;
}

export function delAdmin(n) {
  const before = state.admins.length;
  state.admins = state.admins.filter((x) => x !== n);
  if (state.admins.length === before) return false;
  save();
  return true;
}
