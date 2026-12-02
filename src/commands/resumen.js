import { askAI } from '../services/ai.js';
import { clean } from '../core/security.js';
import { LIMITS } from '../domain/plans.js';

const SYSTEM =
  'Resume textos para estudiantes. Primero una frase con la idea principal; después de 3 a 6 viñetas con lo esencial, ' +
  'en el mismo orden del texto. No agregues nada que no esté en el texto.';

export default {
  name: 'resumen',
  desc: 'Resume un texto o el mensaje al que respondes',
  usage: '<texto> (o responde a un mensaje)',
  plan: 'pro',
  async run(ctx) {
    const quotedText =
      ctx.quoted?.conversation || ctx.quoted?.extendedTextMessage?.text || ctx.quoted?.imageMessage?.caption || '';
    const source = clean(ctx.argText || quotedText, LIMITS[ctx.plan].inputChars);
    if (!source) {
      return ctx.reply(`Uso: ${ctx.prefix}resumen <texto>\nO responde a un mensaje con ${ctx.prefix}resumen.`);
    }
    if (!(await ctx.useAI())) return;
    ctx.typing();
    const answer = await askAI({
      system: SYSTEM,
      level: ctx.level,
      text: `Resume este texto:\n\n${source}`,
      maxTokens: 700,
      temperature: 0.3
    });
    await ctx.replyLong(answer);
  }
};
