#!/usr/bin/env node
// Supervisor 24/7: mantiene Nothing TSchool encendido, lo reinicia si se cae y guarda logs.
// Uso: node watchdog.js [start|stop|status]
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(ROOT, 'data');
const LOG_DIR = path.join(ROOT, 'logs');
const PID_FILE = path.join(DATA_DIR, 'watchdog.pid');
const LOG_FILE = path.join(LOG_DIR, 'bot.log');
const MAX_LOG_BYTES = 2 * 1024 * 1024;
const MAX_FAST_FAILS = 10; // caídas seguidas antes de rendirse
const FAST_FAIL_MS = 60_000; // caída antes de 60 s cuenta como fallo rápido
const MAX_BACKOFF_MS = 60_000;

const command = process.argv[2] || 'start';

function readPid() {
  try {
    return Number(fs.readFileSync(PID_FILE, 'utf8')) || 0;
  } catch {
    return 0;
  }
}

function isAlive(pid) {
  if (!pid) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

if (command === 'status') {
  const pid = readPid();
  console.log(isAlive(pid) ? `Nothing TSchool corriendo (PID ${pid})` : 'Nothing TSchool detenido');
  process.exit(0);
}

if (command === 'stop') {
  const pid = readPid();
  if (isAlive(pid)) {
    process.kill(pid, 'SIGTERM');
    console.log('Nothing TSchool detenido.');
  } else {
    console.log('Nothing TSchool no está corriendo.');
  }
  process.exit(0);
}

if (command !== 'start') {
  console.error('Uso: node watchdog.js [start|stop|status]');
  process.exit(1);
}

if (isAlive(readPid())) {
  console.log('Nothing TSchool ya está corriendo.');
  process.exit(0);
}

fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
fs.mkdirSync(LOG_DIR, { recursive: true, mode: 0o700 });
fs.writeFileSync(PID_FILE, String(process.pid), { mode: 0o600 });

// Log con rotación: al pasar MAX_LOG_BYTES se guarda como bot.log.1
let logBytes = fs.existsSync(LOG_FILE) ? fs.statSync(LOG_FILE).size : 0;
let logStream = openLog();

function openLog() {
  return fs.createWriteStream(LOG_FILE, { flags: 'a', mode: 0o600 });
}

function writeLog(chunk) {
  logBytes += Buffer.byteLength(chunk);
  if (logBytes > MAX_LOG_BYTES) {
    logStream.end();
    try {
      fs.renameSync(LOG_FILE, `${LOG_FILE}.1`);
    } catch {
      /* si falla, seguimos escribiendo */
    }
    logStream = openLog();
    logBytes = 0;
  }
  logStream.write(chunk);
}

const log = (msg) => {
  const line = `[${new Date().toISOString()}] ${msg}\n`;
  process.stdout.write(line);
  writeLog(line);
};

const output = (chunk) => {
  process.stdout.write(chunk);
  writeLog(chunk);
};

// Evita que Android duerma Termux (si el comando existe)
spawn('termux-wake-lock', [], { stdio: 'ignore' }).on('error', () => {});

let child = null;
let stopping = false;
let restartTimer = null;
let fastFails = 0;
let lastStart = 0;

function cleanup(code) {
  try {
    fs.unlinkSync(PID_FILE);
  } catch {
    /* ya no existe */
  }
  logStream.end(() => process.exit(code));
}

function launch() {
  lastStart = Date.now();
  log('Iniciando Nothing TSchool...');
  child = spawn(process.execPath, [path.join(ROOT, 'index.js')], {
    cwd: ROOT,
    env: process.env,
    stdio: ['ignore', 'pipe', 'pipe']
  });
  child.stdout.on('data', output);
  child.stderr.on('data', output);
  child.on('error', (e) => log(`No pude iniciar el proceso: ${e.message}`));
  child.on('exit', (code, signal) => {
    child = null;
    if (stopping) return cleanup(0);
    if (code === 0) {
      log('Nothing TSchool terminó sin errores (sesión cerrada). No se reinicia.');
      return cleanup(0);
    }
    fastFails = Date.now() - lastStart < FAST_FAIL_MS ? fastFails + 1 : 0;
    if (fastFails >= MAX_FAST_FAILS) {
      log('Demasiadas caídas seguidas. Revisa logs/bot.log y tu .env.');
      return cleanup(1);
    }
    const delay = Math.min(MAX_BACKOFF_MS, 2000 * 2 ** fastFails);
    log(`Nothing TSchool se cayó (código ${code ?? signal}). Reintento en ${delay / 1000} s.`);
    restartTimer = setTimeout(launch, delay);
  });
}

function shutdown() {
  if (stopping) return;
  stopping = true;
  log('Apagando Nothing TSchool...');
  clearTimeout(restartTimer);
  if (child) {
    child.kill('SIGTERM');
    setTimeout(() => child && child.kill('SIGKILL'), 5000).unref();
  } else {
    cleanup(0);
  }
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

launch();
