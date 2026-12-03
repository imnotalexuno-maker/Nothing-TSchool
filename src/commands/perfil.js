import { DAILY_AI, LIMITS, PLAN_NAME } from '../domain/plans.js';
import { LEVELS } from '../domain/levels.js';
import { BOT_TZ, daysBetween, formatISO, todayISO } from '../domain/time.js';
import * as cfg from '../store/config.js';
import { statsOf } from '../store/agenda.js';
import { getProfile, hasProfile } from '../store/users.js';
import { jidToNumber } from '../core/security.js';
import { audit } from '../services/audit.js';

// A quién se consulta: el número escrito o mencionado. Null = tu propio perfil.
function targetOf(ctx) {
  const mention = ctx.contextInfo?.mentionedJid?.[0];
  if (mention) return jidToNumber(mention);
  if (!ctx.args[0]) return null; // sin número: tu propio perfil
  const digits = ctx.args[0].replace(/\D/g, '');
  return /^\d{8,15}$/.test(digits) ? digits : 'invalid';
}

function subscriptionText(sub, today) {
  if (sub.plan === 'base') return 'Basic (gratis)';
  const origin = sub.source ? ` · por ${sub.source}` : '';
  if (!sub.until) return `${PLAN_NAME[sub.plan]} · sin vencimiento${origin}`;
  const left = daysBetween(today, sub.until);
  const status = left >= 0 ? `quedan ${left} día${left === 1 ? '' : 's'}` : 'vencido';
  return `${PLAN_NAME[sub.plan]} · vence ${formatISO(sub.until)} (${status})${origin}`;
}

function includesText(plan, prefix = '/') {
  const l = LIMITS[plan];
  const ai = DAILY_AI[plan] === Infinity ? 'IA sin límite' : `${DAILY_AI[plan]} consultas de IA al día`;
  const photos = l.photos ? `${l.photos} fotos en ${prefix}tarea` : `solo texto en ${prefix}tarea`;
  const memory = l.memoryMessages ? `memoria de ${l.memoryMessages} mensajes en ${prefix}ia` : `sin memoria en ${prefix}ia`;
  return `${ai} · ${photos} · ${memory} · ${l.reminders} recordatorios`;
}

const fmtDateTime = (iso) =>
  new Date(iso).toLocaleString('es-MX', {
    timeZone: BOT_TZ, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false
  });

export default {
  name: 'perfil',
  aliases: ['profile'],
  desc: 'Tu perfil y tu suscripción (admin: /perfil <número>)',
  usage: '[número]',
  async run(ctx) {
    const target = targetOf(ctx);
    if (target === 'invalid') return ctx.reply(`Escribe un número con código de país. Ej: ${ctx.prefix}perfil 5215512345678`);
    const other = target !== null;
    if (other && !ctx.isAdmin) return ctx.reply('🔒 Solo el dueño o un admin puede ver el perfil de otra persona.');

    const num = other ? target : ctx.senderNum;
    const isOwner = other ? num === ctx.principal : ctx.isPrincipal;
    if (other && num !== ctx.principal && !hasProfile(num) && cfg.subscriptionOf(num).plan === 'base') {
      return ctx.reply(`No hay datos de ${num}: esa persona no ha usado el bot.`);
    }
    if (other) await audit('admin.log', `perfil actor=${ctx.senderNum} target=${num}`).catch(() => {});

    const today = todayISO();
    const sub = cfg.subscriptionOf(num, isOwner, today);
    const p = getProfile(num);
    const agenda = statsOf(num);
    const aiLimit = DAILY_AI[sub.plan];

    const roles = [];
    if (isOwner) roles.push('dueño');
    if (cfg.hasRole('admin', num, today)) roles.push('admin');
    if (cfg.hasRole('pro', num, today)) roles.push('Pro');
    if (cfg.hasRole('ultra', num, today)) roles.push('Ultra');

    const level = p.level ? LEVELS[p.level].label : 'sin definir (/nivel)';
    const since = p.firstSeen ? formatISO(p.firstSeen) : 'hoy';
    const lastSeen = p.lastSeen ? fmtDateTime(p.lastSeen) : 'ahora';

    const text = [
      other ? `👤 *Perfil de ${num}*` : '👤 *Tu perfil*',
      '━━━━━━━━━━━━━━━━━━━━',
      '',
      '*Suscripción*',
      `• Plan: ${subscriptionText(sub, today)}`,
      `• Incluye: ${includesText(sub.plan, ctx.prefix)}`,
      '',
      '*Cuenta*',
      `• Roles: ${roles.length ? roles.join(', ') : 'ninguno extra'}`,
      `• Nivel: ${level}`,
      `• Desde: ${since} · Última vez: ${lastSeen}`,
      '',
      '*Hoy*',
      `• Consultas de IA: ${p.usageToday}/${aiLimit === Infinity ? '∞' : aiLimit}`,
      '',
      '*Historial*',
      `• Comandos usados: ${p.commands} · Consultas de IA: ${p.totalAI} · Stickers: ${p.stickers}`,
      '',
      '*Agenda*',
      `• Pendientes: ${agenda.pending} · Hechas: ${agenda.done}`
    ];
    if (other) text.push('', '_Vista de admin. Queda registrada en logs/admin.log._');
    return ctx.reply(text.join('\n'));
  }
};
