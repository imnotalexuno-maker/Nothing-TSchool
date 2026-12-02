import { askAI } from '../services/ai.js';
import { clean } from '../core/security.js';

export default {
  name: 'quiz',
  desc: 'Crea preguntas de repaso con respuestas',
  usage: '<tema> [número de preguntas, 3 a 8]',
  plan: 'pro',
  async run(ctx) {
    const words = clean(ctx.argText, 200).split(/\s+/).filter(Boolean);
    let count = 5;
    if (/^\d+$/.test(words[words.length - 1] || '') && words.length > 1) count = Number(words.pop());
    count = Math.min(Math.max(count, 3), 8);
    const topic = words.join(' ');
    if (!topic) return ctx.reply(`Uso: ${ctx.prefix}quiz <tema> [preguntas]\nEj: ${ctx.prefix}quiz Ley de Ohm 5`);

    if (!(await ctx.useAI())) return;
    ctx.typing();
    const answer = await askAI({
      level: ctx.level,
      text: `Haz un quiz de ${count} preguntas de opción múltiple (a, b, c, d) sobre: ${topic}.\nPrimero las preguntas con sus opciones. Al final, una sección "Respuestas" con la letra correcta y una frase de por qué. Sin texto extra.`,
      maxTokens: 1200
    });
    await ctx.replyLong(answer);
  }
};
