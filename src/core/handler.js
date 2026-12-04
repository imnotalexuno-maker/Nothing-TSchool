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
import { RateLimiter, jidToNumber, markSent, wasSent } from './security.js';
import { splitText } from './text.js';
import { ROOT } from '../paths.js';

const MAX_TEXT = 6000;
export const commands = new Map();
const limiter = new RateLimiter({ max: 8, windowMs: 10_000 });
const aiLimiter = new RateLimiter({ max: 6, windowMs: 60_000 });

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

export async function handleMessage(sock, m) {
  const jid = m.key?.remoteJid;
  if (!m.message || !m.key?.id || !jid || jid === 'status@broadcast') return;
  if (wasSent(m.key.id)) return;

  // Nothing atiende chats privados; TSchool procesa exclusivamente grupos.
  const isGroup = jid.endsWith('@g.us');
  if (!isGroup) return;

  const principal = jidToNumber(sock.user?.id);
  if (!principal) return;

  const fromMe = Boolean(m.key.fromMe);
  const prefix = prefixForChat(true);
  const senderNum = fromMe ? principal : jidToNumber(m.key.participant || jid);
  const isPrincipal = fromMe || senderNum === principal;

  const content = normalizeMessageContent(m.message);
  const fullText = extractText(content);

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
  let libre = false;
  if (!text.startsWith(prefix)) {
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

  if (!isPrincipal && !limiter.allow(senderNum)) return;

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
    if (aiUsed) refundAI(senderNum);
    await reply(e?.userMessage || '⚠️ No pude completar eso. Intenta de nuevo en un momento.');
  }
}
