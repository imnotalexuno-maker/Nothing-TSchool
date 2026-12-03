import { researchAI } from '../services/ai.js';
import { clean } from '../core/security.js';

export default {
  name: 'investiga',
  aliases: ['investigar'],
  desc: 'Investiga un tema en la web con fuentes verificables',
  usage: '<tema>',
  async run(ctx) {
    const topic = clean(ctx.argText, 160);
    if (!topic) return ctx.reply(`Uso: ${ctx.prefix}investiga <tema>\nEj: ${ctx.prefix}investiga causas de la Revolución mexicana`);
    if (!(await ctx.useAI())) return;
    ctx.typing();
    const answer = await researchAI({
      level: ctx.level,
      text: `Investiga de forma clara y rigurosa el tema: ${topic}. Explica los puntos principales, incluye contexto y fechas relevantes, separa hechos confirmados de interpretaciones y utiliza fuentes fiables y recientes cuando el tema lo requiera.`,
      maxTokens: 1400
    });
    await ctx.replyLong(answer);
  }
};
