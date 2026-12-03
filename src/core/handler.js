import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { normalizeMessageContent } from '@whiskeysockets/baileys';
import * as cfg from '../store/config.js';
import { aiEnabled } from '../services/ai.js';
import { appendMemoryEntry, isMemoryEnabled } from '../services/memory.js';
import { DAILY_AI, PLAN_NAME, planAtLeast } from '../domain/plans.js';
import { LEVELS } from '../domain/levels.js';
import { debeResponder } from '../domain/ia-modo.js';
import { prefixForChat } from '../domain/chat-prefix.js';
import { iaModoDe } from '../store/ia-modo.js';
import { consumeAI, getLevel, refundAI, touch } from '../store/users.js';
import { addImage } from '../services/inbox.js';
import { downloadImage } from '../services/media.js';
import { RateLimiter, jidToNumber, markSent, wasSent } from './security.js';
import { splitText } from './text.js';
import { ROOT } from '../paths.js';

const MAX_TEXT = 6000; // resumen y corrección aceptan textos largos (plan Ultra)
export const commands = new Map();
const limiter = new RateLimiter({ max: 8, windowMs: 10_000 }); // anti-spam general
const aiLimiter = new RateLimiter({ max: 6, windowMs: 60_000 }); // costo de la API

export async function loadCommands() {
  const dir = path.join(ROOT, 'src', 'commands');
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.js')).sort()) {
    const mod = await import(pathToFileURL(path.join(dir, file)).href);
    const cmd = mod.default;
    if (!/^[a-z][a-z0-9-]{1,20}$/.test(cmd?.name || '') || typeof cmd.run !== 'function') {
      console.error(`Comando inválido ignorado: ${file}`);
      continue;
    }
    commands.set(cmd.name, cmd);
    for (const alias of cmd.aliases || []) commands.set(alias, cmd);
  }
  console.log(`Comandos cargados: ${commands.size}`);
}

function extractText(c) {
  return (
    c?.conversation ||
    c?.extendedTextMessage?.text ||
    c?.imageMessage?.caption ||
    c?.videoMessage?.caption ||
    ''
  );
}

function contextOf(c) {
  return (
    c?.extendedTextMessage?.contextInfo ||
    c?.imageMessage?.contextInfo ||
    c?.videoMessage?.contextInfo ||
    {}
  );
}

// Guarda en el buzón las fotos que llegan al chat privado sin comando, para usarlas con el comando de tareas.
async function bufferIncomingImage(sock, m, content, senderNum) {
  if (!content?.imageMessage) return;
  try {
    const image = await downloadImage(sock, { key: m.key, message: content, info: content.imageMessage });
    if (image) addImage(senderNum, image);
  } catch {
    /* una foto que no se puede bajar no es motivo de error */
  }
}

export async function handleMessage(sock, m) {
  const jid = m.key?.remoteJid;
  if (!m.message || !m.key?.id || !jid || jid === 'status@broadcast') return;
  if (wasSent(m.key.id)) return; // no responder a sus propias respuestas

  const principal = jidToNumber(sock.user?.id); // la cuenta donde corre el bot
  if (!principal) return;

  const isGroup = jid.endsWith('@g.us');
  const fromMe = Boolean(m.key.fromMe);
  const prefix = prefixForChat(isGroup);
  // El dueño solo usa el bot en grupos o en su chat consigo mismo
  if (fromMe && !isGroup && jidToNumber(jid) !== principal) return;

  const content = normalizeMessageContent(m.message);
  const fullText = extractText(content);
  const senderNum = fromMe ? principal : jidToNumber(m.key.participant || jid);
  const isPrincipal = fromMe || senderNum === principal;

  const send = async (msg, opts = {}) => {
    const sent = await sock.sendMessage(jid, msg, { quoted: m, ...opts });
    if (sent?.key?.id) markSent(sent.key.id);
    return sent;
  };
  const reply = (t) => send({ text: String(t).slice(0, 4000) });
  const replyLong = async (t) => {
    for (const part of splitText(t)) await reply(part);
  };
  const typing = () => sock.sendPresenceUpdate('composing', jid).catch(() => {});

  let text = fullText.slice(0, MAX_TEXT);
  let libre = false; // mensaje sin prefijo que va a la IA por el modo "IA siempre"
  if (!text.startsWith(prefix)) {
    // Foto suelta en chat privado: se guarda un momento por si después llega /tarea
    if (!isGroup) await bufferIncomingImage(sock, m, content, senderNum);
    if (text.trim() && isMemoryEnabled(jid)) {
      appendMemoryEntry(jid, { role: 'user', content: text, speaker: m.pushName || senderNum });
    }
    if (!debeResponder(iaModoDe(jid), text)) return;
    text = `${prefix}ia ${text}`;
    libre = true;
  }

  const parts = text.slice(prefix.length).trim().split(/\s+/);
  const cmd = commands.get((parts[0] || '').toLowerCase());
  if (!cmd) return;
  const args = parts.slice(1);

  if (!isPrincipal && !limiter.allow(senderNum)) return; // anti-spam

  const plan = cfg.planOf(senderNum, isPrincipal);
  const level = getLevel(senderNum);
  const isAdmin = isPrincipal || cfg.hasRole('admin', senderNum);
  if (cmd.principal && !isPrincipal) return reply('🔒 Solo el dueño del bot puede usar este comando.');
  if (cmd.admin && !isAdmin) return reply('🔒 Comando solo para admins del bot.');
  if (cmd.plan && !planAtLeast(plan, cmd.plan)) {
    return reply(
      `🔒 ${prefix}${cmd.name} es de plan ${PLAN_NAME[cmd.plan]}. Tu plan es ${PLAN_NAME[plan]}. ` +
        `Escribe ${prefix}info para ver los planes o pide a un admin que te active ${PLAN_NAME[cmd.plan]}.`
    );
  }

  // La cuota de IA se cobra solo cuando el comando va a llamar a la IA (ctx.useAI).
  let aiUsed = false;
  const useAI = async () => {
    if (!aiEnabled()) {
      await reply('La IA no está configurada. El dueño debe ejecutar: npm run setup:ia');
      return false;
    }
    if (!isPrincipal && !aiLimiter.allow(senderNum)) {
      await reply('⏳ Espera un minuto antes de otra consulta de IA.');
      return false;
    }
    const quota = consumeAI(senderNum, DAILY_AI[plan]);
    if (!quota.ok) {
      await reply(`⏳ Llegaste a tus ${quota.limit} consultas de IA de hoy (plan ${PLAN_NAME[plan]}). Se reinician mañana.`);
      return false;
    }
    aiUsed = true;
    return true;
  };

  const contextInfo = contextOf(content);
  const quoted = contextInfo.quotedMessage ? normalizeMessageContent(contextInfo.quotedMessage) : null;

  const ctx = {
    sock, m, jid, isGroup, args,
    argText: args.join(' '),
    content, contextInfo, quoted,
    senderNum, speaker: m.pushName || senderNum, principal, isAdmin, isPrincipal, plan, level: LEVELS[level] ? level : null,
    prefix, commands, send, reply, replyLong, typing, useAI, libre
  };

  touch(senderNum);
  try {
    await cmd.run(ctx);
  } catch (e) {
    const cause = e?.cause;
    const primary = cause?.primaryError;
    const detail = [
      cause?.status ? `status=${cause.status}` : null,
      cause?.model ? `model=${cause.model}` : null,
      primary?.status ? `primaryStatus=${primary.status}` : null,
      cause?.message ? `provider=${String(cause.message).slice(0, 180)}` : null
    ].filter(Boolean).join(' ');
    console.error(`[${cmd.name}] ${e?.message || e}${detail ? ' | ' + detail : ''}`);
    if (aiUsed) refundAI(senderNum); // la consulta no salió: no se cobra
    await reply(e?.userMessage || '⚠️ No pude completar eso. Intenta de nuevo en un momento.');
  }
}
