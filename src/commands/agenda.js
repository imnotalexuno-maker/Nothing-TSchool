import { daysBetween, parseDate, todayISO } from '../domain/time.js';
import { addTask, changeTask, pendingOf } from '../store/agenda.js';
import { clean } from '../core/security.js';

function whenText(due, today) {
  if (!due) return 'sin fecha';
  const d = daysBetween(today, due);
  if (d === 0) return 'vence *hoy*';
  if (d === 1) return 'vence *mañana*';
  if (d < 0) return `*vencida* hace ${-d} día${d === -1 ? '' : 's'}`;
  return `vence en ${d} días (${due.slice(8)}/${due.slice(5, 7)})`;
}

export default {
  name: 'agenda',
  desc: 'Tus tareas con fecha de entrega',
  usage: 'add [fecha] <texto> | done <n> | del <n> | (vacío = lista)',
  async run(ctx) {
    const [sub = 'list', ...rest] = ctx.args;
    const num = ctx.senderNum;
    const today = todayISO();

    if (sub === 'add') {
      let due = null;
      let words = rest;
      const maybe = parseDate(rest[0]);
      if (maybe) {
        due = maybe;
        words = rest.slice(1);
      }
      const text = clean(words.join(' '), 200);
      if (!text) return ctx.reply(`Uso: ${ctx.prefix}agenda add 15/12 Entregar ensayo`);
      addTask(num, { text, due });
      return ctx.reply(`✅ Anotado: *${text}* — ${whenText(due, today)}`);
    }

    if (sub === 'done' || sub === 'del') {
      const pos = Number(rest[0]);
      if (!Number.isInteger(pos) || pos < 1) return ctx.reply(`Uso: ${ctx.prefix}agenda ${sub} <número>`);
      const task = changeTask(num, pos, sub);
      if (!task) return ctx.reply('No encontré esa tarea. Revisa tu lista con ' + ctx.prefix + 'agenda');
      return ctx.reply(sub === 'done' ? `🎉 Lista: *${task.text}*` : `🗑️ Quitada: ${task.text}`);
    }

    if (sub !== 'list') {
      return ctx.reply(
        `Uso:\n${ctx.prefix}agenda add 15/12 Entregar ensayo\n${ctx.prefix}agenda done 1\n${ctx.prefix}agenda del 1`
      );
    }

    const pending = pendingOf(num);
    if (!pending.length) return ctx.reply(`📭 No tienes tareas pendientes.\nAgrega una con ${ctx.prefix}agenda add 15/12 Texto`);
    const lines = pending.map((t, i) => `${i + 1}. ${t.text} — ${whenText(t.due, today)}`);
    return ctx.reply(`📚 *Tus pendientes*\n\n${lines.join('\n')}`);
  }
};
