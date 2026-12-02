import { askAI } from '../services/ai.js';
import { clean } from '../core/security.js';
import { LIMITS } from '../domain/plans.js';
import { forget, recall, remember } from '../services/chat.js';

const RESET = ['borrar', 'reiniciar', 'olvidar'];

export default {
  name: 'ia',
  desc: 'Pregunta a la IA; en Pro y Ultra recuerda la charla 15 min',
  usage: '<pregunta> | borrar',
  async run(ctx) {
    if (RESET.includes((ctx.args[0] || '').toLowerCase())) {
      forget(ctx.senderNum);
      return ctx.reply('🧹 Listo. Olvidé la conversación.');
    }
    const question = clean(ctx.argText, 800);
    if (!question) {
      return ctx.reply(
        `Uso: ${ctx.prefix}ia <pregunta>\nEj: ${ctx.prefix}ia ¿qué es un número primo?\n` +
          `${ctx.prefix}ia borrar → olvida la charla (Pro y Ultra)`
      );
    }
    if (!(await ctx.useAI())) return;
    ctx.typing();
    const memory = LIMITS[ctx.plan].memoryMessages;
    const answer = await askAI({
      level: ctx.level,
      text: question,
      history: memory > 0 ? recall(ctx.senderNum) : [],
      maxTokens: 800
    });
    remember(ctx.senderNum, memory, question, answer);
    await ctx.replyLong(answer);
  }
};
