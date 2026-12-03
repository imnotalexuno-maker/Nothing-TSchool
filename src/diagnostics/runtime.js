// Diagnóstico local sin exponer claves ni datos personales.
import fs from 'fs';
import path from 'path';
import { ROOT } from '../paths.js';
import { aiEnabled } from '../services/ai.js';

const packageInfo = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
function directoryState(name) {
  try { return fs.statSync(path.join(ROOT, name)).isDirectory() ? 'disponible' : 'no es carpeta'; }
  catch { return 'se creará al usar el servicio'; }
}

export function runtimeDiagnostics(commandCount = 0) {
  const memory = process.memoryUsage();
  return {
    version: packageInfo.version,
    node: process.version,
    uptimeSeconds: Math.floor(process.uptime()),
    memoryMb: Math.round(memory.rss / 1024 / 1024),
    commandCount,
    aiConfigured: aiEnabled(),
    dataDirectory: directoryState('data'),
    logsDirectory: directoryState('logs')
  };
}
