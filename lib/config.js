// Roles del bot, guardados en data/config.json. El dueño es la cuenta vinculada (no se guarda aquí).
//   admin: administra el bot (estado y gestión de Pro y Ultra); solo el dueño da o quita admin.
//   pro:   funciones Pro (fotos en /tarea, /quiz, /redacta) y más consultas de IA al día.
//   ultra: todo lo Pro, sin límite diario. Ultra prevalece sobre Pro.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'data');
const FILE = path.join(DIR, 'config.json');
const NUM_RE = /^\d{8,15}$/;
export const ROLES = ['admin', 'pro', 'ultra'];

let state = { admin: [], pro: [], ultra: [] };

const clean = (list) => (Array.isArray(list) ? list.filter((n) => NUM_RE.test(n)) : []);

export function load() {
  try {
    const raw = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    // Compatibilidad con la v0.1 (que guardaba "admins")
    state = {
      admin: clean(raw.admin || raw.admins),
      pro: clean(raw.pro),
      ultra: clean(raw.ultra)
    };
  } catch {
    state = { admin: [], pro: [], ultra: [] };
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

// Cambia un rol. Devuelve false si no hubo cambio.
export function setRole(role, num, on) {
  if (!ROLES.includes(role) || !NUM_RE.test(num)) return false;
  const list = state[role];
  const has = list.includes(num);
  if (on === has) return false;
  state[role] = on ? [...list, num] : list.filter((n) => n !== num);
  save();
  return true;
}

export const hasRole = (role, num) => state[role].includes(num);

// Plan efectivo: "ultra", "pro" o "base". El dueño y los admins tienen plan Ultra.
export function planOf(num, isPrincipal = false) {
  if (isPrincipal || hasRole('admin', num) || hasRole('ultra', num)) return 'ultra';
  if (hasRole('pro', num)) return 'pro';
  return 'base';
}
