import { researchAI } from '../services/ai.js';
import { clean } from '../core/security.js';

export default {
  name: 'noticias',
  aliases: ['news'],
  desc: 'Consulta noticias recientes con fuentes y fechas',
  usage: '<tema>',
  async run(ctx) {
    const topic = clean(ctx.argText, 160);
    if (!topic) return ctx.reply(`Uso: ${ctx.prefix}noticias <tema>\nEj: ${ctx.prefix}noticias tecnología en México`);
    if (!(await ctx.useAI())) return;
    ctx.typing();
    const answer = await researchAI({
      level: ctx.level,
      text: `Busca noticias recientes sobre: ${topic}. Prioriza publicaciones de las últimas 72 horas; si hay pocas, amplía hasta 7 días e indícalo. Devuelve hasta 5 noticias con titular, medio, fecha de publicación, resumen breve y por qué importa. No presentes artículos antiguos como nuevos; diferencia la fecha de publicación de la fecha del hecho. Cita cada noticia con su URL original. Si no encuentras noticias recientes verificables, dilo sin inventar.`,
      maxTokens: 1600
    });
    await ctx.replyLong(answer);
  }
};
