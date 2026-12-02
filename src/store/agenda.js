// Agenda de tareas por persona. Guarda en data/agenda.json con escritura atómica.
import fs from 'fs';
import path from 'path';
import { ROOT } from '../paths.js';

const DIR = path.join(ROOT, 'data');
const FILE = path.join(DIR, 'agenda.json');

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

// Pendientes ordenadas: primero las que tienen fecha, de la más cercana a la más lejana.
export function pendingOf(num) {
  const tasks = (load()[num] || []).filter((t) => !t.done);
  return tasks.sort((a, b) => {
    if (a.due && b.due) return a.due.localeCompare(b.due);
    if (a.due) return -1;
    if (b.due) return 1;
    return a.id - b.id;
  });
}

// Contadores de la agenda: pendientes y hechas.
export function statsOf(num) {
  const list = load()[num] || [];
  return { pending: list.filter((t) => !t.done).length, done: list.filter((t) => t.done).length };
}

export function addTask(num, { text, due }) {
  const db = load();
  const list = db[num] || [];
  const id = list.reduce((max, t) => Math.max(max, t.id), 0) + 1;
  list.push({ id, text, due: due || null, done: false, created: new Date().toISOString() });
  db[num] = list.slice(-200); // tope por persona
  save(db);
  return list[list.length - 1];
}

// Modifica una tarea pendiente por su número en la lista mostrada. Devuelve la tarea o null.
export function changeTask(num, position, action) {
  const pending = pendingOf(num);
  const target = pending[position - 1];
  if (!target) return null;
  const db = load();
  const list = db[num] || [];
  if (action === 'done') list.find((t) => t.id === target.id).done = true;
  if (action === 'del') db[num] = list.filter((t) => t.id !== target.id);
  save(db);
  return target;
}
