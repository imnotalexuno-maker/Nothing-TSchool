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
      '📝 *Tareas y estudio*',
      `${p}tarea [indicaciones] — resuelve con texto (fotos: Pro)`,
      `${p}explica <tema> — explica como si lo estuvieras aprendiendo`,
      `${p}investiga <tema> — resumen con fuente de Wikipedia`,
      `${p}quiz <tema> [n] — preguntas de repaso con respuestas (Pro)`,
      `${p}redacta <tipo> <tema> — ensayo, resumen, correo… (Pro)`,
      '',
      '🧮 *Matemáticas*',
      `${p}calc <expresión o ecuación> — álgebra, ecuaciones, sistemas, cálculo`,
      `Ej: ${p}calc x^2-5x+6=0 · ${p}calc x+y=5; x-y=1 · ${p}calc derivada(x^2, x, 3)`,
      '',
      '📅 *Organización*',
      `${p}agenda — tus pendientes`,
      `${p}agenda add 15/12 <texto> — agrega con fecha`,
      `${p}agenda done <n> / del <n>`,
      '',
      '🧰 *Utilidades*',
      `${p}ia <pregunta> — pregunta libre a la IA`,
      `${p}traducir <de> <a> <texto> — traducción`,
      `${p}hora [zona] — fecha y hora`,
      '',
      '🎚️ *Cuenta*',
      `${p}nivel primaria | secundaria | bachillerato | universidad`,
      `${p}perfil — tu plan y tus consultas de hoy`,
      '',
      '👑 *Admin*',
      `${p}status`,
      `${p}rank add|remove|info admin|pro|ultra <persona>`,
      '',
      `💡 Para una tarea con fotos: envía las fotos y luego escribe ${p}tarea.`
    ].join('\n');
    await ctx.reply(text);
  }
};
