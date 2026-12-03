import { askAI } from '../services/ai.js';
import { clean } from '../core/security.js';
import { MAX_COMPORTAMIENTO, PALABRA_DEFECTO, normalizarComportamiento, promptLibre, validarApodo } from '../domain/ia-modo.js';
import { LIMITS } from '../domain/plans.js';
import { forget, recall, remember } from '../services/chat.js';
import { iaModoDe, setIaModo } from '../store/ia-modo.js';

const RESET = ['borrar', 'reiniciar', 'olvidar'];

const describirModo = ({ modo, apodo }, p) => {
  if (modo === 'off') return `🤖 Modo IA siempre desactivado. Usa ${p}ia <pregunta>.`;
  if (modo === 'todo') return `🤖 Modo IA siempre: respondo a todos los mensajes de este chat. ${p}ia always false lo apaga.`;
  return `🤖 Modo IA activado: respondo cuando alguien diga "${apodo || PALABRA_DEFECTO}". ${p}ia always false lo apaga.`;
};

// "/ia always true | null | false" y "/ia always true then <apodo>".
async function modoSiempre(ctx) {
  const p = ctx.prefix;
  const [, opcionArg, conector, apodoArg] = ctx.args;
  const opcion = (opcionArg || '').toLowerCase();
  const uso =
    `Uso: ${p}ia always true | null | false\n` +
    `${p}ia always true then <apodo> → responde a ese apodo en vez de "ia"`;

  if (!['true', 'null', 'false'].includes(opcion)) return ctx.reply(uso);
  const conApodo = conector !== undefined;
  if (conApodo && (opcion !== 'true' || conector.toLowerCase() !== 'then')) return ctx.reply(uso);

  let apodo;
  if (conApodo) {
    apodo = validarApodo(apodoArg);
    if (!apodo) {
      return ctx.reply(
        'El apodo debe ser una sola palabra de 2 a 20 letras o números. No puede ser "ia", "always", "true", "false", "null", "then", "behavior" ni "reset".'
      );
    }
  }
  if (ctx.isGroup && !ctx.isAdmin) return ctx.reply('🔒 En grupos, solo el dueño o un admin puede cambiar el modo IA siempre.');
  // "null" responde a todo: en un grupo sería spam, así que solo en chats privados.
  if (opcion === 'null' && ctx.isGroup) return ctx.reply(`🔒 En grupos no puedo responder a todos los mensajes. Usa ${p}ia always true.`);

  const modo = opcion === 'false' ? 'off' : opcion === 'null' ? 'todo' : 'palabra';
  const cambio = apodo ? { modo, apodo } : { modo };
  return ctx.reply(describirModo(setIaModo(ctx.jid, cambio), p));
}

// "/ia behavior <texto>": cómo responde la IA libre en este chat. Sin texto, muestra el actual.
async function comportamiento(ctx) {
  const p = ctx.prefix;
  const texto = normalizarComportamiento(ctx.args.slice(1).join(' '));
  if (!texto) {
    const actual = iaModoDe(ctx.jid).comportamiento;
    return ctx.reply(
      `🤖 Comportamiento de la IA libre en este chat: ${actual || 'normal (por defecto)'}.\n` +
        `Cámbialo con ${p}ia behavior <cómo quieres que responda>\n` +
        `${p}ia behavior reset → vuelve al normal`
    );
  }
  if (ctx.isGroup && !ctx.isAdmin) return ctx.reply('🔒 En grupos, solo el dueño o un admin puede cambiar el comportamiento de la IA.');
  if (texto.toLowerCase() === 'reset') {
    setIaModo(ctx.jid, { comportamiento: null });
    return ctx.reply('🤖 Listo. Volví al comportamiento normal de este chat.');
  }
  if (texto.length > MAX_COMPORTAMIENTO) {
    return ctx.reply(`El comportamiento no puede pasar de ${MAX_COMPORTAMIENTO} caracteres.`);
  }
  setIaModo(ctx.jid, { comportamiento: texto });
  return ctx.reply(
    `🤖 Listo. Así responderé cuando el modo IA siempre esté activo en este chat:\n"${texto}"\n` +
      `Se usa con ${p}ia always true o ${p}ia always null.`
  );
}

// Mensaje que responde por el modo IA siempre: IA libre, sin tutor, sin nivel y sin memoria.
async function preguntaLibre(ctx) {
  const pregunta = clean(ctx.argText, 800);
  if (!pregunta) return;
  if (!(await ctx.useAI())) return;
  ctx.typing();
  const answer = await askAI({ system: promptLibre(iaModoDe(ctx.jid)), text: pregunta, maxTokens: 800 });
  await ctx.replyLong(answer);
}

export default {
  name: 'ia',
  desc: 'Pregunta a la IA; en Pro y Ultra recuerda la charla 15 min. Con "always" responde sin escribir /ia',
  usage: '<pregunta> | borrar | always true|null|false | behavior <cómo responder>',
  async run(ctx) {
    if (ctx.libre) return preguntaLibre(ctx);
    const primera = (ctx.args[0] || '').toLowerCase();
    if (primera === 'always') return modoSiempre(ctx);
    if (primera === 'behavior') return comportamiento(ctx);
    if (RESET.includes(primera)) {
      forget(ctx.senderNum);
      return ctx.reply('🧹 Listo. Olvidé la conversación.');
    }
    const question = clean(ctx.argText, 800);
    if (!question) {
      return ctx.reply(
        `Uso: ${ctx.prefix}ia <pregunta>\nEj: ${ctx.prefix}ia ¿qué es un número primo?\n` +
          `${ctx.prefix}ia borrar → olvida la charla (Pro y Ultra)\n` +
          `${ctx.prefix}ia always true → responde cuando digan "ia" (o el apodo que pongas con "then"); null responde a todo; false lo apaga\n` +
          `${ctx.prefix}ia behavior <cómo responder> → personaliza la IA de los modos "always"`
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
