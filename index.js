import 'dotenv/config';
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  Browsers
} from '@whiskeysockets/baileys';
import pino from 'pino';
import { loadCommands, handleMessage } from './src/core/handler.js';
import { load as loadConfig } from './src/store/config.js';
import { startReminders } from './src/services/reminders.js';

const logger = pino({ level: 'silent' });
const PHONE = (process.env.BOT_PHONE || '').replace(/\D/g, '');
const USE_QR = (process.env.LINK_METHOD || 'code').toLowerCase() === 'qr';

loadConfig();
await loadCommands();

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('./session');
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    auth: state,
    logger,
    printQRInTerminal: USE_QR,
    browser: Browsers.ubuntu('Chrome'),
    markOnlineOnConnect: false
  });

  sock.ev.on('creds.update', saveCreds);

  // Vinculación con código de 8 dígitos (la opción QR la muestra Baileys)
  if (!sock.authState.creds.registered && !USE_QR) {
    if (!PHONE) {
      console.error('Falta BOT_PHONE. Ejecuta "npm run setup".');
      process.exit(1);
    }
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(PHONE);
        console.log(`\nCódigo de vinculación: ${code}`);
        console.log('WhatsApp > Dispositivos vinculados > Vincular con número de teléfono\n');
      } catch (e) {
        console.error('No se pudo generar el código:', e.message);
      }
    }, 3000);
  }

  sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    if (connection === 'open') {
      console.log('Nothing TSchool conectado');
      // Programa los recordatorios pendientes y los envía por esta conexión
      startReminders((jid, text, mentions) => sock.sendMessage(jid, { text, mentions }));
    }
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code === DisconnectReason.loggedOut) {
        // Exit 0: el watchdog sabe que no debe reiniciar con una sesión inválida
        console.log('Sesión cerrada desde WhatsApp. Ejecuta "rm -rf session" y luego "npm start".');
        process.exit(0);
      }
      console.log('Reconectando en 5 s...');
      setTimeout(start, 5000);
    }
  });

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

start();
