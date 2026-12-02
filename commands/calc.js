import { calc } from '../lib/calc.js';
import { clean } from '../lib/security.js';

export default {
  name: 'calc',
  desc: 'Calculadora: + - * / % ^ y paréntesis',
  usage: '<expresión>',
  async run(ctx) {
    const expr = clean(ctx.argText, 100);
    if (!expr) return ctx.reply(`Uso: ${ctx.prefix}calc 2+2*3`);
    try {
      const value = calc(expr);
      await ctx.reply(`🧮 ${expr} = *${Number(value.toPrecision(12))}*`);
    } catch {
      await ctx.reply('Expresión no válida. Usa números, + - * / % ^ y paréntesis.');
    }
  }
};
