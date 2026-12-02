// Roles y suscripciones del bot, guardados en data/config.json.
// El dueño es la cuenta vinculada (no se guarda aquí) y siempre tiene plan Ultra.
//   admin: administra el bot; solo el dueño da o quita admin.
//   pro:   plan Pro (fotos en /tarea, /quiz, /redacta, /resumen y más consultas de IA).
//   ultra: plan Ultra (todo lo Pro, sin límite de IA y /corregir, /estudio).
// Cada rol puede tener fecha de vencimiento ("until", AAAA-MM-DD). Sin fecha = sin vencimiento.
import fs from 'fs';
import path from 'path';
import { ROOT } from '../paths.js';
import { todayISO } from '../domain/time.js';

const DIR = path.join(ROOT, 'data');
const FILE = path.join(DIR, 'config.json');
const NUM_RE = /^\d{8,15}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const ROLES = ['admin', 'pro', 'ultra'];

let state = { admin: [], pro: [], ultra: [], until: {} };

const clean = (list) => (Array.isArray(list) ? list.filter((n) => NUM_RE.test(n)) : []);
const keyOf = (role, num) => `${role}:${num}`;

// Un rol vence al final de su fecha. Sin fecha, no vence.
export const isActive = (until, today = todayISO()) => !until || until >= today;

export function load() {
  try {
    const raw = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    // Compatibilidad con la v0.1 (que guardaba "admins")
    state = {
      admin: clean(raw.admin || raw.admins),
      pro: clean(raw.pro),
      ultra: clean(raw.ultra),
      until: {}
    };
    for (const [key, date] of Object.entries(raw.until || {})) {
      const [role, num] = key.split(':');
      if (ROLES.includes(role) && NUM_RE.test(num) && DATE_RE.test(date) && state[role].includes(num)) {
        state.until[key] = date;
      }
    }
  } catch {
    state = { admin: [], pro: [], ultra: [], until: {} };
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

// Da o quita un rol. Con `on` y una fecha, también cambia el vencimiento.
// Devuelve false si no hubo ningún cambio.
export function setRole(role, num, on, until = null) {
  if (!ROLES.includes(role) || !NUM_RE.test(num)) return false;
  if (until && !DATE_RE.test(until)) return false;
  const key = keyOf(role, num);
  const has = state[role].includes(num);
  const prev = state.until[key] || null;

  if (on) {
    if (has && prev === until) return false;
    if (!has) state[role] = [...state[role], num];
    if (until) state.until[key] = until;
    else delete state.until[key];
  } else {
    if (!has) return false;
    state[role] = state[role].filter((n) => n !== num);
    delete state.until[key];
  }
  save();
  return true;
}

// Fecha de vencimiento del rol, o null si no vence (o no lo tiene).
export const roleUntil = (role, num) => state.until[keyOf(role, num)] || null;

// Tiene el rol y no ha vencido.
export const hasRole = (role, num, today = todayISO()) =>
  state[role].includes(num) && isActive(roleUntil(role, num), today);

// Suscripción efectiva: plan, de dónde viene y hasta cuándo.
export function subscriptionOf(num, isPrincipal = false, today = todayISO()) {
  if (isPrincipal) return { plan: 'ultra', source: 'dueño', until: null };
  if (hasRole('admin', num, today)) return { plan: 'ultra', source: 'admin', until: roleUntil('admin', num) };
  if (hasRole('ultra', num, today)) return { plan: 'ultra', source: 'Ultra', until: roleUntil('ultra', num) };
  if (hasRole('pro', num, today)) return { plan: 'pro', source: 'Pro', until: roleUntil('pro', num) };
  return { plan: 'base', source: null, until: null };
}

// Plan efectivo: "ultra", "pro" o "base".
export const planOf = (num, isPrincipal = false) => subscriptionOf(num, isPrincipal).plan;
