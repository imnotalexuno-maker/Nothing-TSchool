import { askAI } from '../lib/ai.js';
import { clean } from '../lib/security.js';

export default {
  name: 'ia',
  desc: 'Pregunta cualquier cosa a la inteligencia artificial',
  usage: '<pregunta>',
  ai: true,
  async run(ctx) {
    const question = clean(ctx.argText, 800);
    if (!question) return ctx.reply(`Uso: ${ctx.prefix}ia <tu pregunta>`);
    ctx.typing();
    await ctx.replyLong(await askAI({ level: ctx.level, text: question, maxTokens: 700 }));
  }
};
