import { askAI } from '../services/ai.js';
import { clean } from '../core/security.js';
import { IA_LIBRE } from '../domain/ia-modo.js';
import { LIMITS } from '../domain/plans.js';
import { forget, recall, remember } from '../services/chat.js';
import { setIaSiempre } from '../store/ia-modo.js';

const RESET = ['borrar', 'reiniciar', 'olvidar'];

// "/ia always true" o "/ia always false": responder a cualquier mensaje que diga "ia", en este chat.
async function modoSiempre(ctx) {
  const valor = (ctx.args[1] || '').toLowerCase();
  if (valor !== 'true' && valor !== 'false') {
    return ctx.reply(`Uso: ${ctx.prefix}ia always true (activa) o ${ctx.prefix}ia always false (desactiva)`);
  }
  if (ctx.isGroup && !ctx.isAdmin) {
    return ctx.reply('🔒 En grupos, solo el dueño o un admin puede activar el modo IA siempre.');
  }
  const on = valor === 'true';
  setIaSiempre(ctx.jid, on);
  return ctx.reply(
    on
      ? `🤖 Modo IA siempre activado en este chat. Responderé a los mensajes que digan "ia", sin escribir ${ctx.prefix}ia. Para desactivarlo: ${ctx.prefix}ia always false`
      : `🤖 Modo IA siempre desactivado. Vuelve a usar ${ctx.prefix}ia <pregunta>.`
  );
}

// Mensaje que dice "ia" en un chat con el modo activo: IA libre, sin tutor, sin nivel y sin memoria.
async function preguntaLibre(ctx) {
  const pregunta = clean(ctx.argText, 800);
  if (!pregunta) return;
  if (!(await ctx.useAI())) return;
  ctx.typing();
  const answer = await askAI({ system: IA_LIBRE, text: pregunta, maxTokens: 800 });
  await ctx.replyLong(answer);
}

export default {
  name: 'ia',
  desc: 'Pregunta a la IA; en Pro y Ultra recuerda la charla 15 min. Con "always true" responde sin escribir /ia',
  usage: '<pregunta> | borrar | always true|false',
  async run(ctx) {
    if (ctx.libre) return preguntaLibre(ctx);
    const primera = (ctx.args[0] || '').toLowerCase();
    if (primera === 'always') return modoSiempre(ctx);
    if (RESET.includes(primera)) {
      forget(ctx.senderNum);
      return ctx.reply('🧹 Listo. Olvidé la conversación.');
    }
    const question = clean(ctx.argText, 800);
    if (!question) {
      return ctx.reply(
        `Uso: ${ctx.prefix}ia <pregunta>\nEj: ${ctx.prefix}ia ¿qué es un número primo?\n` +
          `${ctx.prefix}ia borrar → olvida la charla (Pro y Ultra)\n` +
          `${ctx.prefix}ia always true → responde a cualquier mensaje que diga "ia" (false lo desactiva)`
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
