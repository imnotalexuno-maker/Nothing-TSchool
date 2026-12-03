// Modo "IA siempre" por chat, guardado en data/ia-modo.json. Clave: el JID del chat.
// Valor: { modo: 'off' | 'palabra' | 'todo', apodo: texto o null, comportamiento: texto o null }.
// Antes el valor era true (modo por la palabra "ia"); se sigue leyendo así.
import path from 'path';
import { readJson, writeJsonAtomic } from '../utils/json-store.js';
import { ROOT } from '../paths.js';

const FILE = path.join(ROOT, 'data', 'ia-modo.json');
const MODOS = ['off', 'palabra', 'todo'];

function load() {
  const stored = readJson(FILE, {});
  return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
}

// Modo actual del chat, siempre con sus tres campos.
export function iaModoDe(jid) {
  const valor = load()[jid];
  if (valor === true) return { modo: 'palabra', apodo: null, comportamiento: null }; // formato anterior
  if (!valor || typeof valor !== 'object' || !MODOS.includes(valor.modo)) {
    return { modo: 'off', apodo: null, comportamiento: null };
  }
  return {
    modo: valor.modo,
    apodo: typeof valor.apodo === 'string' ? valor.apodo : null,
    comportamiento: typeof valor.comportamiento === 'string' ? valor.comportamiento : null
  };
}

// Cambia solo los campos indicados, guarda y devuelve el modo resultante.
export function setIaModo(jid, cambio) {
  const db = load();
  const nuevo = { ...iaModoDe(jid), ...cambio };
  db[jid] = nuevo;
  writeJsonAtomic(FILE, db);
  return nuevo;
}
