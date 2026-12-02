import fs from 'fs';
import path from 'path';
import { ROOT } from '../paths.js';
import { DAILY_AI, PLAN_NAME } from '../domain/plans.js';

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const REPO = 'https://github.com/imnotalexuno-maker/Nothing-TSchool';

const NOVEDADES = [
  ['0.4.15', 'Perfil con estadísticas (/perfil y /profile), /info, código reorganizado y setup de IA sin bloqueos.'],
  ['0.4.1', '`npm run setup:ia` configura Gemini directamente.'],
  ['0.4.0', 'Gemini como servicio de IA, compatible con el formato de OpenAI.'],
  ['0.3.0', 'Stickers de imagen y animados (`/sticker`), con nombre y autor. Menú con banner.'],
  ['0.2.0', 'Calculadora académica, roles Pro y Ultra, niveles educativos y límites diarios de IA.'],
  ['0.1.0', 'Primera versión: tareas con texto y fotos, explicaciones, investigación, quiz, redacción y agenda.']
];

export default {
  name: 'info',
  desc: 'Qué es Nothing TSchool, novedades y datos técnicos',
  async run(ctx) {
    const commands = new Set(ctx.commands.values()).size;
    const uptime = Math.floor(process.uptime());
    const h = Math.floor(uptime / 3600);
    const m = Math.floor((uptime % 3600) / 60);

    const text = [
      '🎓 *Nothing TSchool*',
      `Bot académico de WhatsApp. Te ayuda con tareas, explicaciones, cálculo, investigación y organización, y corre 24/7 en Termux.`,
      '',
      `*Versión:* ${pkg.version}`,
      `*Comandos:* ${commands} · *Activo:* ${h} h ${m} min`,
      '',
      '*Novedades*',
      ...NOVEDADES.map(([v, t]) => `• v${v}: ${t}`),
      '',
      '*Funciones*',
      '• Tareas con texto y fotos (`/tarea`), explicaciones, quiz y redacción',
      '• Calculadora: álgebra, ecuaciones, sistemas, derivadas e integrales (`/calc`)',
      '• Investigación con fuente de Wikipedia (`/investiga`)',
      '• Agenda con fechas, pendientes y hechas (`/agenda`)',
      '• Stickers de imagen y animados (`/sticker`)',
      '• Niveles: primaria, secundaria, bachillerato y universidad (`/nivel`)',
      '',
      '*Planes*',
      `• ${PLAN_NAME.base}: ${DAILY_AI.base} consultas de IA al día`,
      `• ${PLAN_NAME.pro}: ${DAILY_AI.pro} al día, fotos en /tarea, /quiz y /redacta`,
      `• ${PLAN_NAME.ultra}: sin límite. Incluye todo lo Pro`,
      '',
      '*Arquitectura*',
      '• `src/core`: manejador de mensajes, permisos y anti-spam',
      '• `src/services`: IA (Gemini), descargas, stickers con ffmpeg y HTTP seguro',
      '• `src/domain`: reglas puras, como la calculadora, los planes y las fechas',
      '• `src/store`: datos en JSON (roles, perfiles, agenda)',
      '• `src/commands`: un archivo por comando; se carga solo',
      '• `index.js`: conexión con WhatsApp · `watchdog.js`: 24/7',
      '',
      '*Tecnología*',
      `• Node ${process.version} · Baileys ${pkg.dependencies['@whiskeysockets/baileys']}`,
      '• Licencia MIT',
      '',
      '*Privacidad*',
      '• Las fotos para /tarea se usan para responder; no se guardan en disco y su buzón caduca en 3 minutos.',
      '• Se guardan tu perfil, tu nivel, tu agenda y tus contadores en `data/`.',
      '• Los cambios de rol quedan en `logs/roles.log`.',
      '',
      `🔗 ${REPO}`
    ].join('\n');

    await ctx.replyLong(text);
  }
};
