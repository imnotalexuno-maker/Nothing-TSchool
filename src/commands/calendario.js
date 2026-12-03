import { parseMonth, renderCalendar } from '../domain/calendar.js';

export default {
  name: 'calendario',
  desc: 'Calendario mensual con entregas de tu agenda',
  usage: '[MM/AAAA]',
  async run(ctx) {
    const month = parseMonth(ctx.args[0]);
    if (!month) return ctx.reply('Uso: ' + ctx.prefix + 'calendario [MM/AAAA]\nEj: ' + ctx.prefix + 'calendario 12/2026');
    return ctx.reply(renderCalendar({ num: ctx.senderNum, ...month }));
  }
};
