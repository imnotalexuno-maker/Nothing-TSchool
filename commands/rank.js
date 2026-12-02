import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import * as cfg from '../lib/config.js';
import { jidToNumber } from '../lib/security.js';
import { todayISO } from '../lib/time.js';

const LOG = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'logs', 'roles.log');

// Cada cambio de admin queda registrado: fecha, quién lo hizo y a quién afectó.
async function audit(action, actor, target) {
  await fs.mkdir(path.dirname(LOG), { recursive: true });
  await fs.appendFile(LOG, `${new Date().toISOString()} ${action} actor=${actor} target=${target}\n`, { mode: 0o600 });
}

export default {
  name: 'rank',
  desc: 'Admins del bot: agregar, quitar o ver',
  usage: 'add|remove|info [número o @tag]',
  principal: true,
  async run(ctx) {
    const [sub, target] = ctx.args;
    const admins = cfg.get().admins;

    if (sub === 'info' && !target && !ctx.mentions?.length) {
      return ctx.reply(
        admins.length
          ? `👑 Admins extra (${admins.length}):\n${admins.map((n) => '• ' + n).join('\n')}`
          : 'Solo tú eres admin. Agrega uno con /rank add @persona'
      );
    }

    const mention = ctx.contextInfo?.mentionedJid?.[0];
    const num = mention ? jidToNumber(mention) : (target || '').replace(/\D/g, '');
    if (!['add', 'remove', 'info'].includes(sub) || !/^\d{8,15}$/.test(num)) {
      return ctx.reply(`Uso: ${ctx.prefix}rank add|remove|info <número o @tag>`);
    }

    if (sub === 'info') {
      return ctx.reply(admins.includes(num) ? `👑 ${num} es admin del bot.` : `${num} no es admin del bot.`);
    }
    if (num === ctx.senderNum) return ctx.reply('Ese número es el dueño del bot.');

    const ok = sub === 'add' ? cfg.addAdmin(num) : cfg.delAdmin(num);
    if (ok) await audit(sub, ctx.senderNum, num).catch(() => {});
    return ctx.reply(
      ok ? `✅ ${sub === 'add' ? 'Admin agregado' : 'Admin quitado'}: ${num} (${todayISO()})` : 'No hubo cambios.'
    );
  }
};
