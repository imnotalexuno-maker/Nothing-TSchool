import 'dotenv/config';
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  Browsers
} from '@whiskeysockets/baileys';
import path from 'node:path';
import qrcode from 'qrcode-terminal';
import pino from 'pino';
import { loadCommands, handleMessage } from './src/core/handler.js';
import { load as loadConfig } from './src/store/config.js';
import { startReminders } from './src/services/reminders.js';
import { ROOT } from './src/paths.js';

const logger = pino({ level: 'silent' });
const SESSION_DIR = path.join(ROOT, 'session');
const PHONE = (process.env.BOT_PHONE || '').replace(/\D/g, '');
const USE_QR = (process.env.LINK_METHOD || 'code').toLowerCase() === 'qr';

loadConfig();
await loadCommands();

let reconnectTimer = null;
let pairingRequested = false;
let shuttingDown = false;

async function start() {
  // Sesión exclusiva de TSchool, independiente de Nothing.
  const { state, saveCreds } = await useMultiFileAuthState(SESSION_DIR);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    auth: state,
    logger,
    browser: Browsers.ubuntu('Chrome'),
    markOnlineOnConnect: false
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', ({ connection, qr, lastDisconnect }) => {
    if (qr && USE_QR) {
      console.log('\nEscanea este código desde WhatsApp > Dispositivos vinculados:\n');
      qrcode.generate(qr, { small: true });
    }

    if (connection === 'open') {
      console.log('Nothing TSchool conectado correctamente.');
      pairingRequested = false;
      startReminders((jid, text, mentions) => sock.sendMessage(jid, { text, mentions }));
    }

    if (connection === 'close' && !shuttingDown) {
      const error = lastDisconnect?.error;
      const code = error?.output?.statusCode ?? error?.cause?.output?.statusCode;
      const detail = error?.message || 'Sin detalle adicional';

      console.error(`Conexión cerrada (código ${code ?? 'desconocido'}): ${detail}`);

      if (code === DisconnectReason.loggedOut) {
        console.error(
          'WhatsApp rechazó la sesión (401 / loggedOut). Si la sesión fue revocada, vuelve a vincular TSchool desde su propia carpeta session. No borres la sesión de Nothing.'
        );
        process.exit(0);
      }

      if (reconnectTimer) clearTimeout(reconnectTimer);
      console.log('Intentando reconectar en 5 segundos...');
      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        start().catch((e) => console.error('Error al reconectar:', e.message));
      }, 5000);
    }
  });

  if (!sock.authState.creds.registered && !USE_QR && !pairingRequested) {
    if (!PHONE) {
      console.error('Falta BOT_PHONE. Ejecuta "npm run setup".');
      process.exit(1);
      return;
    }
    pairingRequested = true;
    setTimeout(async () => {
      if (shuttingDown || sock.authState.creds.registered) return;
      try {
        const code = await sock.requestPairingCode(PHONE);
        console.log(`\nCódigo de vinculación: ${code}`);
        console.log('WhatsApp > Dispositivos vinculados > Vincular con número de teléfono\n');
      } catch (e) {
        pairingRequested = false;
        console.error('No se pudo generar el código de vinculación:', e?.message || e);
      }
    }, 3000);
  }

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    for (const m of messages) {
      try {
        await handleMessage(sock, m);
      } catch (e) {
        console.error('Error en mensaje:', e.message);
      }
    }
  });
}

process.on('unhandledRejection', (e) => console.error('Rechazo no manejado:', e?.message || e));
process.on('uncaughtException', (e) => console.error('Excepción:', e?.message || e));
process.on('SIGINT', () => { shuttingDown = true; if (reconnectTimer) clearTimeout(reconnectTimer); });
process.on('SIGTERM', () => { shuttingDown = true; if (reconnectTimer) clearTimeout(reconnectTimer); });

start().catch((e) => {
  console.error('No se pudo iniciar Nothing TSchool:', e?.message || e);
  process.exitCode = 1;
});
