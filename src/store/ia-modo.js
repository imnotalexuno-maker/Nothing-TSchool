// Chats con el modo "IA siempre" activo, guardados en data/ia-modo.json. Clave: el JID del chat.
import path from 'path';
import { readJson, writeJsonAtomic } from '../utils/json-store.js';
import { ROOT } from '../paths.js';

const FILE = path.join(ROOT, 'data', 'ia-modo.json');

function load() {
  const stored = readJson(FILE, {});
  return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
}

export const iaSiempreActivo = (jid) => load()[jid] === true;

export function setIaSiempre(jid, on) {
  const db = load();
  if (on) db[jid] = true;
  else delete db[jid];
  writeJsonAtomic(FILE, db);
}
