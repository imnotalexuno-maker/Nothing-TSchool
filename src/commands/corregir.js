import { askAI } from '../services/ai.js';
import { LIMITS } from '../domain/plans.js';

const SYSTEM = [
  'Eres un profesor que corrige respuestas de estudiantes por WhatsApp, con justicia y claridad.',
  'Para cada respuesta: su número, una nota de 0 a 10, qué está bien, qué falta o está mal, y la respuesta correcta en una o dos líneas.',
  'Al final: nota promedio y dos recomendaciones concretas para estudiar.',
  'Sé exacto: si una respuesta es correcta, dilo sin inventar errores. Si no puedes juzgar algo por falta de datos, dilo.'
].join(' ');

export default {
  name: 'corregir',
  desc: 'Corrige tus respuestas con nota y retroalimentación',
  usage: '[tema] + tus respuestas',
  plan: 'ultra',
  async run(ctx) {
    // El texto completo llega aquí con sus saltos de línea (el comando va en la primera línea).
    const raw = ctx.content?.conversation || ctx.content?.extendedTextMessage?.text || '';
    const body = raw.replace(/^\s*\/\S+/, '').trim();
    const quotedText = ctx.quoted?.conversation || ctx.quoted?.extendedTextMessage?.text || '';
    const source = (body || quotedText).slice(0, LIMITS[ctx.plan].inputChars).trim();
    if (!source) {
      return ctx.reply(
        `Uso: ${ctx.prefix}corregir <tema>\n<tus respuestas, una por línea>\n` +
          `O responde a un mensaje con tus respuestas y escribe ${ctx.prefix}corregir.\n\n` +
          `Ej:\n${ctx.prefix}corregir Derivadas\n1) 2x\n2) cos x`
      );
    }
    if (!(await ctx.useAI())) return;
    ctx.typing();
    const answer = await askAI({
      system: SYSTEM,
      level: ctx.level,
      text: `Tema y respuestas de la persona (la primera línea puede ser el tema):\n\n${source}`,
      maxTokens: 1500,
      temperature: 0.2
    });
    await ctx.replyLong(answer);
  }
};
