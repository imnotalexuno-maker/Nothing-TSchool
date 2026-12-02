import { parseGrades, weightedAverage } from '../domain/grades.js';

export default {
  name: 'promedio',
  desc: 'Promedio de calificaciones de 0 a 10, con peso opcional',
  usage: '<calificaciones> (ej. 8 9 7.5 o 8:30 9:20)',
  async run(ctx) {
    if (!ctx.args.length) {
      return ctx.reply(
        `Uso: ${ctx.prefix}promedio <calificaciones>\nEj: ${ctx.prefix}promedio 8 9 7.5\n` +
          `Con peso: ${ctx.prefix}promedio 8:30 9:20 7:50 (el número después de : es el peso)`
      );
    }
    const parsed = parseGrades(ctx.args);
    if (parsed.error) return ctx.reply(`⚠️ ${parsed.error}`);
    const { items } = parsed;
    const avg = weightedAverage(items).toFixed(2);
    const count = `${items.length} calificación${items.length === 1 ? '' : 'es'}`;
    const weighted = items.some((i) => i.weight !== 1) ? ' (ponderado)' : '';
    return ctx.reply(`📊 *Promedio: ${avg}*\n${count}${weighted}`);
  }
};
