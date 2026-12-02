import { askAI } from '../services/ai.js';
import { clean } from '../core/security.js';

const TYPES = {
  ensayo: 'un ensayo corto de 2 párrafos',
  resumen: 'un resumen de 5 líneas',
  introduccion: 'una introducción de un párrafo',
  conclusion: 'una conclusión de un párrafo',
  correo: 'un correo formal y breve para un maestro'
};

export default {
  name: 'redacta',
  desc: 'Redacta un ensayo, resumen, introducción, conclusión o correo',
  usage: '<tipo> <tema>',
  plan: 'pro',
  async run(ctx) {
    const [type = '', ...rest] = ctx.args;
    const topic = clean(rest.join(' '), 300);
    const kind = type.toLowerCase();
    if (!TYPES[kind] || !topic) {
      return ctx.reply(
        `Uso: ${ctx.prefix}redacta <tipo> <tema>\nTipos: ${Object.keys(TYPES).join(', ')}\nEj: ${ctx.prefix}redacta correo pedir prórroga de la tarea`
      );
    }
    if (!(await ctx.useAI())) return;
    ctx.typing();
    const answer = await askAI({
      level: ctx.level,
      text: `Redacta ${TYPES[kind]} sobre: ${topic}.\nTono claro y natural, sin frases de relleno. Entrega solo el texto, listo para copiar.`,
      maxTokens: 800
    });
    await ctx.replyLong(answer);
  }
};
