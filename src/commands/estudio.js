import { askAI } from '../services/ai.js';
import { addTask } from '../store/agenda.js';
import { clean } from '../core/security.js';
import { daysBetween, formatISO, parseDate, todayISO } from '../domain/time.js';
import { parseStudyLines } from '../domain/study.js';

const MAX_DAYS = 60;

export default {
  name: 'estudio',
  desc: 'Plan de estudio hasta una fecha; lo agrega a tu agenda',
  usage: '<DD/MM> <tema>',
  plan: 'ultra',
  async run(ctx) {
    const [dateArg = '', ...rest] = ctx.args;
    const topic = clean(rest.join(' '), 200);
    const due = parseDate(dateArg);
    if (!due || !topic) {
      return ctx.reply(`Uso: ${ctx.prefix}estudio <DD/MM> <tema>\nEj: ${ctx.prefix}estudio 15/12 Cálculo: derivadas e integrales`);
    }
    const today = todayISO();
    const days = daysBetween(today, due);
    if (days < 1) return ctx.reply('La fecha tiene que ser de mañana en adelante.');
    if (days > MAX_DAYS) return ctx.reply(`El plan cubre hasta ${MAX_DAYS} días. Elige una fecha más cercana.`);

    if (!(await ctx.useAI())) return;
    ctx.typing();
    const raw = await askAI({
      level: ctx.level,
      temperature: 0.3,
      maxTokens: 900,
      text:
        `Haz un plan de estudio sobre: ${topic}. Hoy es ${today} y el examen o entrega es el ${due} (${days} días después).\n` +
        'Devuelve SOLO entre 5 y 12 líneas, una por sesión, con este formato exacto:\n' +
        'AAAA-MM-DD | tarea concreta y medible\n' +
        `Las fechas deben estar entre ${today} y ${due}, en orden. Sin encabezados ni texto extra.`
    });

    const items = parseStudyLines(raw, today, due, 12);
    if (!items.length) return ctx.reply('No pude armar un plan claro. Intenta con un tema más concreto.');
    for (const item of items) addTask(ctx.senderNum, { text: item.text, due: item.due });

    const list = items.map((it) => `• ${formatISO(it.due)} — ${it.text}`).join('\n');
    await ctx.replyLong(
      `📚 *Plan de estudio: ${topic}*\nHasta el ${formatISO(due)}\n\n${list}\n\n` +
        `✅ Agregué ${items.length} tareas a tu agenda. Míralas con ${ctx.prefix}agenda.`
    );
  }
};
