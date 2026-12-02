import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import * as cfg from '../lib/config.js';
import { PLAN_NAME } from '../lib/plans.js';
import { jidToNumber } from '../lib/security.js';

const LOG = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'logs', 'roles.log');
const ROLE_LABEL = { admin: 'Admin', pro: 'Pro', ultra: 'Ultra' };

// Cada cambio de rol queda registrado: fecha, acción, rol, quién lo hizo y a quién afectó.
async function audit(action, role, actor, target) {
  await fs.mkdir(path.dirname(LOG), { recursive: true });
  await fs.appendFile(LOG, `${new Date().toISOString()} ${action} ${role} actor=${actor} target=${target}\n`, { mode: 0o600 });
}

export default {
  name: 'rank',
  desc: 'Roles del bot: admin, Pro y Ultra',
  usage: 'add|remove|info <admin|pro|ultra> <número o @tag>',
  admin: true,
  async run(ctx) {
    const [sub, roleArg, ...rest] = ctx.args;
    const s = cfg.get();

    if (sub === 'info' && !roleArg) {
      const list = (arr) => (arr.length ? arr.map((n) => `  • ${n}`).join('\n') : '  (nadie)');
      return ctx.reply(
        `👑 *Roles*\n\nAdmin:\n${list(s.admin)}\n\nPro:\n${list(s.pro)}\n\nUltra:\n${list(s.ultra)}\n\n` +
          `Uso: ${ctx.prefix}rank add pro @persona`
      );
    }

    const role = cfg.ROLES.includes(roleArg) ? roleArg : null;
    const targetArg = role ? rest[0] : roleArg;
    const mention = ctx.contextInfo?.mentionedJid?.[0];
    const num = mention ? jidToNumber(mention) : (targetArg || '').replace(/\D/g, '');
    if (!['add', 'remove', 'info'].includes(sub) || !role || !/^\d{8,15}$/.test(num)) {
      return ctx.reply(
        `Uso: ${ctx.prefix}rank add|remove|info <admin|pro|ultra> <número o @tag>\nEj: ${ctx.prefix}rank add pro @persona`
      );
    }

    if (sub === 'info') {
      const plan = cfg.planOf(num);
      return ctx.reply(
        `👤 ${num}\nRol ${ROLE_LABEL[role]}: ${cfg.hasRole(role, num) ? 'sí' : 'no'}\nPlan actual: ${PLAN_NAME[plan]}`
      );
    }

    // Solo el dueño da o quita admin; un admin puede gestionar Pro y Ultra
    if (role === 'admin' && !ctx.isPrincipal) return ctx.reply('🔒 Solo el dueño puede dar o quitar admin.');
    if (num === ctx.senderNum) return ctx.reply('Ese número es el dueño del bot.');

    const changed = cfg.setRole(role, num, sub === 'add');
    if (!changed) {
      return ctx.reply(sub === 'add' ? `${num} ya tenía el rol ${ROLE_LABEL[role]}.` : `${num} no tenía el rol ${ROLE_LABEL[role]}.`);
    }
    await audit(sub, role, ctx.senderNum, num).catch(() => {});
    return ctx.reply(`✅ ${sub === 'add' ? 'Rol agregado' : 'Rol quitado'}: ${ROLE_LABEL[role]} → ${num}`);
  }
};
