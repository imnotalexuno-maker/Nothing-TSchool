import { clean } from '../core/security.js';
import { countdownText, parseDate, todayISO } from '../domain/time.js';

export default {
  name: 'faltan',
  desc: 'Cuenta regresiva a un examen o entrega',
  usage: '<DD/MM> <evento>',
  async run(ctx) {
    const [dateArg = '', ...rest] = ctx.args;
    let due = parseDate(dateArg);
    if (!due) {
      return ctx.reply(`Uso: ${ctx.prefix}faltan <DD/MM> <evento>\nEj: ${ctx.prefix}faltan 15/12 Examen de cálculo`);
    }
    const today = todayISO();
    // Sin año y ya pasó: se toma el próximo año (un examen de enero, escrito en diciembre).
    if (!/\d{4}$/.test(dateArg) && due < today) due = `${Number(due.slice(0, 4)) + 1}${due.slice(4)}`;
    return ctx.reply(countdownText(due, clean(rest.join(' '), 80), today));
  }
};
