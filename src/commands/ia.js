import { TUTOR, askAI } from '../services/ai.js';
import { necesitaBusqueda } from '../domain/busqueda.js';
import { actualizarResumen, bloqueResumen } from '../services/resumen.js';
import { clean } from '../core/security.js';
import { PALABRA_DEFECTO, normalizarComportamiento, promptLibre, validarApodo } from '../domain/ia-modo.js';
import { LIMITS } from '../domain/plans.js';
import { forget, recall, remember } from '../services/chat.js';
import { appendMemoryEntry, clearMemory, getMemoryHistory, getResumen, isMemoryEnabled, memoryStats, setMemoryEnabled } from '../services/memory.js';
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
  const alcancePrivado = conector?.toLowerCase() === 'but' && apodoArg?.toLowerCase() === 'private';
  const uso =
    `Uso: ${p}ia always true | false | status\n` +
    `${p}ia always true but private → responde a todos los mensajes privados\n` +
    `${p}ia always true then <apodo> → responde a ese apodo en vez de "ia"`;

  if (opcion === 'status') return ctx.reply(describirModo(iaModoDe(ctx.jid), p));
  if (!['true', 'null', 'false'].includes(opcion)) return ctx.reply(uso);
  const conApodo = conector !== undefined && !alcancePrivado;
  if (alcancePrivado && (opcion !== 'true' || ctx.isGroup)) return ctx.reply('🔒 `but private` solo se puede activar en chats privados.');
  if (conector !== undefined && !alcancePrivado && (opcion !== 'true' || conector.toLowerCase() !== 'then')) return ctx.reply(uso);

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
  if ((opcion === 'null' || alcancePrivado) && ctx.isGroup) return ctx.reply(`🔒 En grupos no puedo responder a todos los mensajes. Usa ${p}ia always true.`);

  const modo = opcion === 'false' ? 'off' : (opcion === 'null' || alcancePrivado) ? 'todo' : 'palabra';
  const cambio = apodo ? { modo, apodo } : { modo };
  return ctx.reply(describirModo(setIaModo(ctx.jid, cambio), p));
}

// Memoria persistente: se activa explícitamente porque registra mensajes de todo el chat.
async function memoria(ctx) {
  const p = ctx.prefix;
  const accion = (ctx.args[1] || 'status').toLowerCase();
  if (!['on', 'off', 'status', 'clear', 'borrar', 'ver'].includes(accion)) {
    return ctx.reply(`Uso: ${p}ia memoria on | off | status | clear | ver`);
  }
  if (ctx.isGroup && !ctx.isAdmin && ['on', 'off', 'clear', 'borrar'].includes(accion)) {
    return ctx.reply('🔒 En grupos, solo el dueño o un admin puede administrar la memoria compartida.');
  }
  if (accion === 'on') {
    setMemoryEnabled(ctx.jid, true);
    return ctx.reply(`🧠 Memoria activada para este chat. Desde ahora guardaré los mensajes de texto y captions que lleguen aquí para mantener el contexto. En grupos, esto incluye los mensajes de sus participantes. Usa ${p}ia memoria off para detener el registro o ${p}ia memoria clear para borrar lo guardado.`);
  }
  if (accion === 'off') {
    setMemoryEnabled(ctx.jid, false);
    return ctx.reply(`🧠 Memoria desactivada. Dejo de registrar mensajes nuevos; los recuerdos existentes se conservan hasta que uses ${p}ia memoria clear.`);
  }
  if (accion === 'clear' || accion === 'borrar') {
    clearMemory(ctx.jid);
    forget(ctx.senderNum);
    return ctx.reply('🧹 Memoria persistente de este chat borrada.');
  }
  if (accion === 'ver') {
    const resumen = getResumen(ctx.jid);
    return ctx.reply(
      resumen
        ? `🧠 Resumen de este chat:\n${resumen.texto}`
        : '🧠 Todavía no hay resumen. Se crea solo cuando se acumulan suficientes mensajes guardados.'
    );
  }
  const stats = memoryStats(ctx.jid);
  return ctx.reply(
    `🧠 Memoria de este chat: ${stats.enabled ? 'activada' : 'desactivada'}\n` +
    `Mensajes guardados: ${stats.entries}\n` +
    `Almacenamiento: ${(stats.bytes / 1024).toFixed(1)} KB\n` +
    `Activar: ${p}ia memoria on\nDesactivar: ${p}ia memoria off\nBorrar: ${p}ia memoria clear`
  );
}

// "/ia behavior <texto>": cómo responde la IA libre en este chat.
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
  setIaModo(ctx.jid, { comportamiento: texto });
  return ctx.reply(
    `🤖 Listo. Así responderé cuando el modo IA siempre esté activo en este chat:\n"${texto}"\n` +
      `Se usa con ${p}ia always true o ${p}ia always null.`
  );
}

// IA libre: usa el historial persistente del chat si está activado.
async function preguntaLibre(ctx) {
  const pregunta = clean(ctx.argText, 800);
  if (!pregunta) return;
  if (!(await ctx.useAI())) return;
  ctx.typing();
  const history = getMemoryHistory(ctx.jid, pregunta, true);
  const resumen = getResumen(ctx.jid);
  const answer = await askAI({
    system: [promptLibre(iaModoDe(ctx.jid)), resumen ? bloqueResumen(resumen.texto) : ''].filter(Boolean).join(' '),
    text: pregunta,
    history,
    maxTokens: 800,
    buscar: necesitaBusqueda(pregunta)
  });
  if (isMemoryEnabled(ctx.jid)) {
    appendMemoryEntry(ctx.jid, { role: 'assistant', content: answer });
    actualizarResumen(ctx.jid).catch(() => {});
  }
  await ctx.replyLong(answer);
}

export default {
  name: 'ia',
  desc: 'Consulta a la IA con memoria contextual persistente opcional por chat o grupo.',
  usage: '<pregunta> | borrar | memoria on|off|status|clear | always true|null|false | behavior <estilo>',
  async run(ctx) {
    if (ctx.libre) return preguntaLibre(ctx);
    const primera = (ctx.args[0] || '').toLowerCase();
    if (primera === 'always') return modoSiempre(ctx);
    if (primera === 'behavior') return comportamiento(ctx);
    if (primera === 'memoria' || primera === 'memory') return memoria(ctx);
    if (RESET.includes(primera)) {
      if (ctx.isGroup && !ctx.isAdmin) return ctx.reply('🔒 En grupos, solo el dueño o un admin puede borrar la memoria compartida.');
      clearMemory(ctx.jid);
      forget(ctx.senderNum);
      return ctx.reply('🧹 Listo. Borré la memoria de este chat.');
    }
    const question = clean(ctx.argText, 800);
    if (!question) {
      return ctx.reply(
        `Uso: ${ctx.prefix}ia <pregunta>\nEj: ${ctx.prefix}ia ¿qué es un número primo?\n` +
          `${ctx.prefix}ia memoria on → activa memoria de este chat\n` +
          `${ctx.prefix}ia memoria status → consulta su estado\n` +
          `${ctx.prefix}ia memoria off → detiene el registro\n` +
          `${ctx.prefix}ia memoria clear → borra lo guardado\n` +
          `${ctx.prefix}ia always true but private → responde a todos los mensajes privados\n` +
          `${ctx.prefix}ia always status → consulta el modo actual\n` +
          `${ctx.prefix}ia behavior <cómo responder> → personaliza la IA libre`
      );
    }
    if (!(await ctx.useAI())) return;
    ctx.typing();
    const persistent = isMemoryEnabled(ctx.jid);
    const legacyLimit = LIMITS[ctx.plan].memoryMessages;
    if (persistent) appendMemoryEntry(ctx.jid, { role: 'user', content: question, speaker: ctx.speaker });
    const history = persistent
      ? getMemoryHistory(ctx.jid, question, true)
      : legacyLimit > 0 ? recall(ctx.senderNum) : [];
    const resumen = persistent ? getResumen(ctx.jid) : null;
    const answer = await askAI({
      level: ctx.level,
      text: question,
      history,
      maxTokens: 800,
      temperature: 0.2,
      system: resumen ? [TUTOR, bloqueResumen(resumen.texto)].join(' ') : TUTOR,
      buscar: necesitaBusqueda(question)
    });
    if (persistent) {
      appendMemoryEntry(ctx.jid, { role: 'assistant', content: answer });
      actualizarResumen(ctx.jid).catch(() => {});
    } else {
      remember(ctx.senderNum, legacyLimit, question, answer);
    }
    await ctx.replyLong(answer);
  }
};
