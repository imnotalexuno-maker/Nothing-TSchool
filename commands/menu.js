import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const version = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;

export default {
  name: 'menu',
  desc: 'Muestra todos los comandos',
  async run(ctx) {
    const p = ctx.prefix;
    const text = [
      `🎓 *Nothing TSchool* · v${version}`,
      '━━━━━━━━━━━━━━━━━━━━',
      '',
      '📝 *Tareas*',
      `${p}tarea [indicaciones] — resuelve con texto y/o fotos`,
      `${p}explica <tema> — explica como si lo estuvieras aprendiendo`,
      `${p}investiga <tema> — resumen con fuente de Wikipedia`,
      `${p}quiz <tema> [n] — preguntas de repaso con respuestas`,
      `${p}redacta <tipo> <tema> — ensayo, resumen, correo, etc.`,
      '',
      '📅 *Organización*',
      `${p}agenda — tus pendientes`,
      `${p}agenda add 15/12 <texto> — agrega con fecha`,
      `${p}agenda done <n> / del <n>`,
      '',
      '🧰 *Utilidades*',
      `${p}calc <expresión> — calculadora`,
      `${p}traducir <de> <a> <texto> — traducción`,
      `${p}hora [zona] — fecha y hora`,
      `${p}ia <pregunta> — pregunta libre a la IA`,
      '',
      '👑 *Admin*',
      `${p}status · ${p}rank add|remove|info`,
      '',
      `💡 Para una tarea con fotos: envía las fotos y luego escribe ${p}tarea. También sirve en el pie de la foto.`
    ].join('\n');
    await ctx.reply(text);
  }
};
