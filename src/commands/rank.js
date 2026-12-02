import * as cfg from '../store/config.js';
import { PLAN_NAME } from '../domain/plans.js';
import { jidToNumber } from '../core/security.js';
import { addDays, formatISO, todayISO } from '../domain/time.js';
import { audit } from '../services/audit.js';

const ROLE_LABEL = { admin: 'Admin', pro: 'Pro', ultra: 'Ultra' };
const MAX_DAYS = 3650;

// Vencimiento de un rol para mostrarlo en las listas.
function untilTag(role, num) {
  const until = cfg.roleUntil(role, num);
  if (!until) return ' (sin vencimiento)';
  return cfg.hasRole(role, num) ? ` (vence ${formatISO(until)})` : ` (vencido ${formatISO(until)})`;
}

export default {
  name: 'rank',
  desc: 'Roles y suscripciones: admin, Pro y Ultra (con días opcionales)',
  usage: 'add|remove|info <admin|pro|ultra> <número o @tag> [días]',
  admin: true,
  async run(ctx) {
    const [sub, roleArg, ...rest] = ctx.args;
    const s = cfg.get();

    if (sub === 'info' && !roleArg) {
      const list = (role) => (s[role].length ? s[role].map((n) => `  • ${n}${untilTag(role, n)}`).join('\n') : '  (nadie)');
      return ctx.reply(
        `👑 *Roles*\n\nAdmin:\n${list('admin')}\n\nPro:\n${list('pro')}\n\nUltra:\n${list('ultra')}\n\n` +
          `Uso: ${ctx.prefix}rank add pro @persona 30 (30 días)`
      );
    }

    const role = cfg.ROLES.includes(roleArg) ? roleArg : null;
    const tokens = role ? rest : [];
    const days = tokens.find((t) => /^\d{1,4}$/.test(t)); // los números de teléfono tienen 8 a 15 dígitos
    const targetToken = tokens.find((t) => t !== days) || '';
    const mention = ctx.contextInfo?.mentionedJid?.[0];
    const num = mention ? jidToNumber(mention) : targetToken.replace(/\D/g, '');
    const usage =
      `Uso: ${ctx.prefix}rank add|remove|info <admin|pro|ultra> <número o @tag> [días]\n` +
      `Ej: ${ctx.prefix}rank add pro @persona 30`;
    if (!['add', 'remove', 'info'].includes(sub) || !role || !/^\d{8,15}$/.test(num)) return ctx.reply(usage);

    if (sub === 'info') {
      const subscription = cfg.subscriptionOf(num);
      const has = cfg.hasRole(role, num) ? `sí${untilTag(role, num)}` : 'no';
      return ctx.reply(`👤 ${num}\nRol ${ROLE_LABEL[role]}: ${has}\nPlan actual: ${PLAN_NAME[subscription.plan]}`);
    }

    // Solo el dueño da o quita admin; un admin puede gestionar Pro y Ultra
    if (role === 'admin' && !ctx.isPrincipal) return ctx.reply('🔒 Solo el dueño puede dar o quitar admin.');
    if (num === ctx.senderNum) return ctx.reply('Ese número es el dueño del bot.');
    if (days && (Number(days) < 1 || Number(days) > MAX_DAYS)) return ctx.reply(`Los días van de 1 a ${MAX_DAYS}.`);

    const until = sub === 'add' && days ? addDays(todayISO(), Number(days)) : null;
    const changed = cfg.setRole(role, num, sub === 'add', until);
    if (!changed) {
      return ctx.reply(sub === 'add' ? `${num} ya tenía el rol ${ROLE_LABEL[role]} con esa fecha.` : `${num} no tenía el rol ${ROLE_LABEL[role]}.`);
    }
    await audit('roles.log', `${sub} ${role} actor=${ctx.senderNum} target=${num}${until ? ` until=${until}` : ''}`).catch(() => {});

    let detail = '';
    if (sub === 'add') detail = until ? `\nVence: ${formatISO(until)} (${days} días)` : '\nSin vencimiento.';
    return ctx.reply(`✅ ${sub === 'add' ? 'Rol agregado' : 'Rol quitado'}: ${ROLE_LABEL[role]} → ${num}${detail}`);
  }
};
