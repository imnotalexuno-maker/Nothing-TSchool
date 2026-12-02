import { runMath } from '../domain/calc.js';

const HELP = [
  '🧮 *Calculadora académica*',
  '• Operaciones: + − × • · * / ÷ % ^ ² ³ !',
  '• Raíces y constantes: √16, √(x+1), π, e',
  '• Trigonometría: sin, cos, tan (grados con °, ej. sin(30°))',
  '• Logaritmos: log(1000), ln(e), log(8,2)',
  '• Combinatoria: C(5,2), P(5,2), gcd, lcm',
  '• Ecuaciones: 2x+3=7, x²-5x+6=0 (también complejas)',
  '• Sistemas: x+y=5; x-y=1 (hasta 3 incógnitas)',
  '• Comparaciones: 3 > 2, 2 ≠ 3, 4 ≥ 4',
  '• Cálculo: derivada(x^2, x, 3), integral(x^2, x, 0, 1), suma(k, k, 1, 10)',
  '• Dar valores: 2x+y=5 en y=1'
].join('\n');

export default {
  name: 'calc',
  desc: 'Calculadora académica: álgebra, ecuaciones, sistemas y cálculo',
  usage: '<expresión o ecuación>',
  async run(ctx) {
    if (!ctx.argText) return ctx.reply(`${HELP}\n\nEj: ${ctx.prefix}calc x^2-5x+6=0`);
    try {
      await ctx.reply(`🧮 ${runMath(ctx.argText)}`);
    } catch (e) {
      await ctx.reply(`⚠️ ${e.message}`);
    }
  }
};
