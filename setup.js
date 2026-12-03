#!/usr/bin/env node
// Asistente: vinculación de WhatsApp o configuración de IA.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const ENV_FILE = path.join(ROOT, '.env');
const CREDS_FILE = path.join(ROOT, 'session', 'creds.json');
const NUM_RE = /^\d{8,15}$/;

function readEnv() {
  const vars = {};
  try {
    for (const line of fs.readFileSync(ENV_FILE, 'utf8').split('\n')) {
      const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
      if (m) vars[m[1]] = m[2];
    }
  } catch {}
  return vars;
}
function writeEnv(vars) {
  const body = Object.entries(vars).map(([k, v]) => k + '=' + v).join('\n') + '\n';
  fs.writeFileSync(ENV_FILE, body, { mode: 0o600 });
}
function isLinked() {
  try { return JSON.parse(fs.readFileSync(CREDS_FILE, 'utf8')).registered === true; }
  catch { return false; }
}
function createAsker() {
  const pending = [], waiters = [];
  let buffer = '', closed = false;
  const deliver = (line) => waiters.length ? waiters.shift()(line) : pending.push(line);
  const onData = (chunk) => {
    buffer += chunk;
    let idx;
    while ((idx = buffer.search(/[\r\n]/)) !== -1) {
      const line = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 1).replace(/^\n/, '');
      deliver(line);
    }
  };
  const onEnd = () => { closed = true; while (waiters.length) waiters.shift()(null); };
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', onData);
  process.stdin.on('end', onEnd);
  process.stdin.resume();
  const ask = (question) => {
    process.stdout.write(question);
    if (pending.length) return Promise.resolve(pending.shift());
    if (closed) return Promise.resolve(null);
    return new Promise((resolve) => waiters.push(resolve));
  };
  const close = () => {
    process.stdin.removeListener('data', onData);
    process.stdin.removeListener('end', onEnd);
    process.stdin.pause();
  };
  return { ask, close };
}
const cancelled = () => { throw new Error('Configuración cancelada.'); };

async function linkFlow() {
  if (isLinked()) {
    console.log('Nothing TSchool ya está vinculado. Para cambiar de cuenta: rm -rf session');
    return;
  }
  if (!process.stdin.isTTY) {
    console.error('Ejecuta "npm start" directamente desde Termux para configurar el bot.');
    process.exit(1);
  }
  const env = readEnv();
  const { ask, close } = createAsker();
  console.log('\n  Nothing TSchool · Vinculación de WhatsApp\n');
  console.log('  ¿Cómo quieres conectarte?\n');
  console.log('    1) Código QR');
  console.log('    2) Código de 8 dígitos\n');
  let method = '';
  while (!method) {
    const answer = ((await ask('  Elige 1 o 2: ')) ?? cancelled()).trim();
    if (answer === '1') method = 'qr';
    if (answer === '2') method = 'code';
  }
  let phone = env.BOT_PHONE || '';
  if (method === 'code') {
    const hint = phone ? ' (Enter para ' + phone + ')' : '';
    for (;;) {
      const typed = ((await ask('\n  Número del bot, con código de país y sin +' + hint + ': ')) ?? cancelled()).trim().replace(/\D/g, '');
      const value = typed || phone;
      if (NUM_RE.test(value)) { phone = value; break; }
      console.log('  Número no válido. Ejemplo: 5215512345678');
    }
  }
  writeEnv({ ...env, LINK_METHOD: method, BOT_PHONE: phone });
  close();
  console.log(method === 'qr'
    ? '\n  Listo. Al iniciar aparecerá un QR: escanéalo en WhatsApp > Dispositivos vinculados.\n'
    : '\n  Listo. Al iniciar aparecerá un código: escríbelo en WhatsApp > Dispositivos vinculados > Vincular con número.\n');
}

const GEMINI = {
  base: 'https://generativelanguage.googleapis.com/v1beta',
  model: 'gemini-4-hydrogen'
};

async function aiFlow() {
  if (!process.stdin.isTTY) {
    console.error('Ejecuta "npm run setup:ia" directamente desde Termux.');
    process.exit(1);
  }
  const env = readEnv();
  const { ask, close } = createAsker();
  console.log('\n  Nothing TSchool · Configuración de IA (Gemini)\n');
  console.log('  API nativa Interactions · contexto multimodal · fecha y hora dinámicas.\n');
  console.log('  Obtén tu API key en Google AI Studio. Se aceptan fotos en /tarea.\n');
  console.log('  Modelos disponibles (sujetos a cuota y disponibilidad):');
  console.log('    1) Gemini 4 Hydrogen — modelo principal');
  console.log('    2) Gemini 4 Neon — razonamiento avanzado (requiere facturación)');
  console.log('    3) Gemini 4 Carbon — razonamiento máximo (requiere facturación)');
  console.log('    4) Gemini 3.8 Flash — rápido y equilibrado');
  console.log('    5) Gemini 3.5 Flash-Lite — opción ligera');
  console.log('  También puedes escribir otro ID compatible.\n');
  const key = ((await ask('  API key: ')) ?? cancelled()).trim();
  if (!key) { close(); throw new Error('No escribiste la API key.'); }
  const currentModel = env.AI_MODEL || GEMINI.model;
  const selection = ((await ask('  Modelo [Enter = ' + GEMINI.model + '; actual = ' + currentModel + ']: ')) ?? cancelled()).trim();
  const choices = {
    '1': 'gemini-4-hydrogen',
    '2': 'gemini-4-neon',
    '3': 'gemini-4-carbon',
    '4': 'gemini-3.8-flash',
    '5': 'gemini-3.5-flash-lite'
  };
  const model = selection ? (choices[selection] || selection) : GEMINI.model;
  close();
  writeEnv({ ...env, AI_API_KEY: key, AI_BASE_URL: GEMINI.base, AI_MODEL: model });
  console.log('\n  IA configurada con Gemini Interactions (' + model + '). Para aplicarla: npm stop && npm start\n');
}

const flow = process.argv[2] === 'ai' ? aiFlow : linkFlow;
flow().then(() => process.exit(0)).catch((e) => {
  console.error('\n  ' + e.message);
  process.exit(1);
});
