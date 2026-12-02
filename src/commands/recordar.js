import { LIMITS, PLAN_NAME } from '../domain/plans.js';
import { describeMinutes, parseDuration } from '../domain/duration.js';
import { clean } from '../core/security.js';
import { addReminder, cancelReminder, countReminders, listReminders } from '../services/reminders.js';

export default {
  name: 'recordar',
  desc: 'Recordatorios: /recordar 30 min estudiar',
  usage: '<tiempo> <texto> | lista | borrar <id>',
  async run(ctx) {
    const [sub = ''] = ctx.args;
    const p = ctx.prefix;

    if (sub.toLowerCase() === 'lista') {
      const list = listReminders(ctx.senderNum);
      if (!list.length) return ctx.reply(`No tienes recordatorios. Crea uno con ${p}recordar 30 min estudiar`);
      const lines = list.map((r) => `• ${new Date(r.at).toLocaleString('es-MX', { timeZone: 'America/Mexico_City' })} — ${r.text} (id ${r.id})`);
      return ctx.reply(`⏰ *Tus recordatorios*\n${lines.join('\n')}\n\nBorrar: ${p}recordar borrar <id>`);
    }
    if (sub.toLowerCase() === 'borrar') {
      const id = (ctx.args[1] || '').toLowerCase();
      if (!id) return ctx.reply(`Uso: ${p}recordar borrar <id>. Mira los ids con ${p}recordar lista`);
      return ctx.reply(cancelReminder(ctx.senderNum, id) ? '🗑️ Recordatorio borrado.' : 'No encontré ese id.');
    }

    const duration = parseDuration(ctx.args);
    if (!duration) {
      return ctx.reply(
        `Uso: ${p}recordar <tiempo> <texto>\nEj: ${p}recordar 30 min estudiar\nEj: ${p}recordar 2 h entregar tarea\n` +
          'Tiempo máximo: 24 horas.'
      );
    }
    const text = clean(duration.rest.join(' '), 200);
    if (!text) return ctx.reply(`Escribe qué te recuerdo. Ej: ${p}recordar 30 min estudiar`);

    const max = LIMITS[ctx.plan].reminders;
    if (countReminders(ctx.senderNum) >= max) {
      return ctx.reply(`Ya tienes ${max} recordatorios activos (plan ${PLAN_NAME[ctx.plan]}). Borra alguno con ${p}recordar borrar <id>.`);
    }
    const reminder = addReminder({ num: ctx.senderNum, jid: ctx.jid, minutes: duration.minutes, text });
    return ctx.reply(`⏰ Listo. Te lo recuerdo ${describeMinutes(duration.minutes)} (id ${reminder.id}).`);
  }
};
