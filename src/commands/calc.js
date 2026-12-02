import { runMath } from '../domain/calc.js';
import { aiEnabled, askAI } from '../services/ai.js';
import { clean } from '../core/security.js';

const HELP = [
  '🧮 *Calculadora con procedimiento*',
  '• La IA resuelve el problema y te muestra los pasos.',
  '• Operaciones: + − × • · * / ÷ % ^ ² ³ !',
  '• Raíces y constantes: √16, √(x+1), π, e',
  '• Trigonometría: sin, cos, tan (grados con °, ej. sin(30°))',
  '• Logaritmos: log(1000), ln(e), log(8,2)',
  '• Ecuaciones: 2x+3=7, x²-5x+6=0 · Sistemas: x+y=5; x-y=1',
  '• Cálculo: derivada(x^2, x, 3), integral(x^2, x, 0, 1)',
  '• Problemas escritos: "¿cuántos litros caben en un tanque de 2 m × 3 m × 0.5 m?"',
  '• Sin IA y al instante: /calc rapido x^2-5x+6=0'
].join('\n');

const CALC_SYSTEM = [
  'Eres un profesor de matemáticas que responde por WhatsApp, en español de México.',
  'Resuelve el problema paso a paso, numerando cada paso y diciendo qué haces y por qué.',
  'Escribe las operaciones en texto simple: ^ para potencias, sqrt(x) para raíz, * para multiplicar, / para dividir. Nada de LaTeX ni tablas.',
  'Comprueba el resultado antes de responder (sustituye, despeja o verifica).',
  'Termina con una línea que empiece con "Respuesta:" y el resultado final en *negrita*.',
  'Si faltan datos, dilo y di qué supones.'
].join(' ');

export default {
  name: 'calc',
  desc: 'Resuelve con IA y muestra el procedimiento (rapido = sin IA)',
  usage: '[rapido] <problema o expresión>',
  async run(ctx) {
    let words = ctx.args;
    const quick = /^(rapido|rápido)$/i.test(words[0] || '');
    if (quick) words = words.slice(1);
    const expr = clean(words.join(' '), 800);
    if (!expr) return ctx.reply(`${HELP}\n\nEj: ${ctx.prefix}calc 2x+3=7\nEj: ${ctx.prefix}calc rapido sin(30°)`);

    // Primero la calculadora: el resultado exacto sirve para verificar a la IA.
    let local = null;
    let localError = null;
    try {
      local = runMath(expr);
    } catch (e) {
      localError = e.message;
    }

    if (quick || !aiEnabled()) {
      if (local !== null) return ctx.reply(`🧮 ${local}`);
      return ctx.reply(`⚠️ ${localError}${quick ? `\nSin "rapido", la IA puede resolverlo con procedimiento.` : ''}`);
    }

    if (!(await ctx.useAI())) return;
    ctx.typing();
    const prompt =
      local !== null
        ? `Problema: ${expr}\nResultado verificado con calculadora: ${local}\n` +
          'Escribe el procedimiento que llega a ese resultado. Si tu cálculo no coincide, dilo y corrige.'
        : `Problema: ${expr}\nResuélvelo con procedimiento.`;
    const answer = await askAI({ system: CALC_SYSTEM, level: ctx.level, text: prompt, maxTokens: 1200, temperature: 0.1 });
    await ctx.replyLong(local !== null ? `🧮 *Resultado:* ${local}\n\n${answer}` : answer);
  }
};
