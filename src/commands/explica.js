import { askAI } from '../services/ai.js';
import { clean } from '../core/security.js';

export default {
  name: 'explica',
  desc: 'Explica un tema como si lo estuvieras aprendiendo',
  usage: '<tema>',
  async run(ctx) {
    const topic = clean(ctx.argText, 300);
    if (!topic) return ctx.reply(`Uso: ${ctx.prefix}explica <tema>\nEj: ${ctx.prefix}explica fotosíntesis`);
    if (!(await ctx.useAI())) return;
    ctx.typing();
    const answer = await askAI({
      level: ctx.level,
      text: `Explica este tema a un estudiante: ${topic}.\nFormato: 1) la idea principal en 2 líneas, 2) un ejemplo concreto, 3) un error común. Máximo 200 palabras.`,
      maxTokens: 600
    });
    await ctx.replyLong(answer);
  }
};
