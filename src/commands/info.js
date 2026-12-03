import fs from 'fs';
import path from 'path';
import { ROOT } from '../paths.js';
import { DAILY_AI, LIMITS, PLAN_NAME } from '../domain/plans.js';

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const REPO = 'https://github.com/imnotalexuno-maker/Nothing-TSchool';

const NOVEDADES = [
  ['0.4.69', '`/ia behavior <cómo responder>` personaliza la IA de los modos "always". `/ia always null` ahora responde como persona normal.'],
  ['0.4.68', '`/ia always true then <apodo>` responde al apodo en vez de "ia". `/ia always null` responde a todo en chats privados.'],
  ['0.4.67', '`/ia always true` responde a cualquier mensaje que diga "ia", sin escribir `/ia`. `/ia always false` lo desactiva.'],
  ['0.4.66', 'La IA conoce los títulos oficiales de CONALITEG de tu nivel cuando preguntas por un libro. Sigue sin leer su contenido.'],
  ['0.4.65', 'Región México: la IA usa el sistema educativo mexicano como referencia y precios en pesos. Nuevo `/libros`: libros oficiales de CONALITEG por nivel y grado, con enlace.'],
  ['0.4.64','Se restaura el banner animado del menú y se actualiza la versión del proyecto.'],
  ['0.4.61', 'Menú por categorías, con el plan de cada comando entre paréntesis.'],
  ['0.4.60', 'Planes Basic, Pro y Ultra con sus límites. Suscripciones con vencimiento. Perfil de otras personas para admins. IA con memoria y /calc que resuelve con procedimiento. Nuevos: /promedio, /convertir, /faltan, /recordar, /resumen, /estudio y /corregir.'],
  ['0.4.15', 'Perfil con estadísticas (/perfil y /profile), /info y código reorganizado.'],
  ['0.4.1', '`npm run setup:ia` configura Gemini directamente.'],
  ['0.4.0', 'Gemini como servicio de IA, compatible con el formato de OpenAI.'],
  ['0.3.0', 'Stickers de imagen y animados (`${ctx.prefix}sticker`), con nombre y autor. Menú con banner.'],
  ['0.2.0', 'Calculadora académica, roles Pro y Ultra, niveles educativos y límites diarios de IA.'],
  ['0.1.0', 'Primera versión: tareas con texto y fotos, explicaciones, investigación, quiz, redacción y agenda.']
];

const planLine = (plan, prefix = '/') => {
  const l = LIMITS[plan];
  const ai = DAILY_AI[plan] === Infinity ? 'IA sin límite' : `${DAILY_AI[plan]} consultas de IA al día`;
  const photos = l.photos ? `${l.photos} fotos en ${prefix}tarea` : `solo texto en ${prefix}tarea`;
  const memory = l.memoryMessages ? `memoria de ${l.memoryMessages} mensajes en ${prefix}ia` : `sin memoria en ${prefix}ia`;
  return `• *${PLAN_NAME[plan]}*: ${ai}, ${photos}, ${memory}, ${l.reminders} recordatorios`;
};

export default {
  name: 'info',
  desc: 'Qué es el bot, planes, novedades y datos técnicos',
  async run(ctx) {
    const commands = new Set(ctx.commands.values()).size;
    const uptime = Math.floor(process.uptime());
    const h = Math.floor(uptime / 3600);
    const m = Math.floor((uptime % 3600) / 60);

    const text = [
      '🎓 *Nothing TSchool*',
      'Bot académico de WhatsApp: tareas, explicaciones, cálculo con procedimiento, investigación, agenda y más. Corre 24/7 en Termux.',
      '',
      '*Región:* México (sistema educativo de la SEP como referencia)',
      `*Versión:* ${pkg.version} · *Comandos:* ${commands} · *Activo:* ${h} h ${m} min`,
      '',
      '*Planes*',
      planLine('base', ctx.prefix),
      planLine('pro', ctx.prefix),
      planLine('ultra', ctx.prefix),
      `Para ver todos los comandos y su plan: ${ctx.prefix}menu`,
      '',
      '*Novedades*',
      ...NOVEDADES.map(([v, t]) => `• v${v}: ${t.replaceAll('/', ctx.prefix)}`),
      '',
      '*Funciones*',
      '• Tareas con texto (y fotos en Pro y Ultra): `${ctx.prefix}tarea`',
      '• Calculadora con procedimiento de IA: `${ctx.prefix}calc` (sin IA: `${ctx.prefix}calc rapido`)',
      '• Explicaciones, quiz, redacción y resumen: `${ctx.prefix}explica`, `${ctx.prefix}quiz`, `${ctx.prefix}redacta`, `${ctx.prefix}resumen`',
      '• Corrección de tus respuestas con nota (Ultra): `${ctx.prefix}corregir`',
      '• Plan de estudio que se agrega a tu agenda (Ultra): `${ctx.prefix}estudio`',
      '• Promedios, conversiones y cuentas regresivas: `${ctx.prefix}promedio`, `${ctx.prefix}convertir`, `${ctx.prefix}faltan`',
      '• Recordatorios: `${ctx.prefix}recordar 30 min estudiar`',
      '• Investigación con fuente de Wikipedia: `${ctx.prefix}investiga`',
      '• Libros oficiales de CONALITEG por nivel y grado, con enlace: `${ctx.prefix}libros primaria 3`',
      '• Agenda con fechas: `${ctx.prefix}agenda` · Stickers: `${ctx.prefix}sticker`',
      '• Perfil y suscripción: `${ctx.prefix}perfil` (admins pueden ver el de otra persona)',
      '',
      '*Arquitectura*',
      '• `src/core`: manejador de mensajes, permisos, cuotas y anti-spam',
      '• `src/services`: IA (Gemini), memoria corta, recordatorios, stickers con ffmpeg y HTTP seguro',
      '• `src/domain`: reglas puras (calculadora, planes, fechas, unidades, promedios)',
      '• `src/store`: datos en JSON (roles, suscripciones, perfiles, agenda)',
      '• `src/commands`: un archivo por comando; se carga solo',
      '• `index.js`: conexión con WhatsApp · `watchdog.js`: 24/7',
      '',
      '*Tecnología*',
      `• Node ${process.version} · Baileys ${pkg.dependencies['@whiskeysockets/baileys']} · Licencia MIT`,
      '',
      '*Privacidad*',
      '• Las fotos de /tarea viven en memoria 3 minutos; no se guardan en disco.',
      '• La charla de /ia vive en memoria 15 minutos. `${ctx.prefix}ia borrar` la olvida.',
      '• Tu perfil, nivel, agenda y suscripción se guardan en `data/`. Los recordatorios se borran al enviarse.',
      '• Los cambios de rol quedan en `logs/roles.log`; los perfiles que ven los admins, en `logs/admin.log`.',
      '',
      `🔗 ${REPO}`
    ].join('\n');

    await ctx.replyLong(text);
  }
};
