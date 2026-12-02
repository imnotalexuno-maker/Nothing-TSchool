// Bitácora de acciones sensibles (cambios de rol, perfiles vistos por admins). Va a logs/<archivo>.
import fs from 'fs/promises';
import path from 'path';
import { ROOT } from '../paths.js';

export async function audit(file, text) {
  const dir = path.join(ROOT, 'logs');
  await fs.mkdir(dir, { recursive: true, mode: 0o700 });
  await fs.appendFile(path.join(dir, file), `${new Date().toISOString()} ${text}\n`, { mode: 0o600 });
}
