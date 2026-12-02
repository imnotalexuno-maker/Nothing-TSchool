import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { PLAN_NAME } from '../lib/plans.js';
import { LEVELS } from '../lib/levels.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BANNER = path.join(ROOT, 'assets', 'banner.mp4');
const version = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;

// El banner se lee una vez. Si el archivo no existe, el menú sale solo como texto.
let banner;
function loadBanner() {
  if (banner === undefined) {
    try {
      banner = fs.readFileSync(BANNER);
    } catch {
      banner = null;
    }
  }
  return banner;
}

const section = (title, lines) => [`*${title}*`, ...lines, ''];

export default {
  name: 'menu',
  desc: 'Muestra todos los comandos',
  async run(ctx) {
    const p = ctx.prefix;
    const level = ctx.level ? LEVELS[ctx.level].label : 'sin definir';
    const text = [
      '🎓 *Nothing TSchool*',
      `v${version} · Plan ${PLAN_NAME[ctx.plan]} · Nivel ${level}`,
      '━━━━━━━━━━━━━━━━━━━━',
      '',
      ...section('📝 Tareas y estudio', [
        `${p}tarea [indicaciones] — resuelve con texto (fotos: Pro)`,
        `${p}explica <tema> — explícalo paso a paso`,
        `${p}investiga <tema> — resumen con fuente de Wikipedia`,
        `${p}quiz <tema> [n] — preguntas de repaso (Pro)`,
        `${p}redacta <tipo> <tema> — ensayo, resumen, correo… (Pro)`
      ]),
      ...section('🧮 Matemáticas', [
        `${p}calc <expresión> — álgebra, ecuaciones, sistemas y cálculo`,
        `   ej. ${p}calc x^2-5x+6=0 · ${p}calc x+y=5; x-y=1`
      ]),
      ...section('📅 Agenda', [
        `${p}agenda — tus pendientes`,
        `${p}agenda add 15/12 <texto> — agrega con fecha`,
        `${p}agenda done <n> · ${p}agenda del <n>`
      ]),
      ...section('🎨 Stickers', [
        `${p}sticker — foto o video a sticker (animado si es video)`,
        `${p}sticker nombre: <pack> descripción: <autor>`,
        `${p}sticker-with-audio — video con audio: sticker + nota de voz`
      ]),
      ...section('🧰 Utilidades', [
        `${p}ia <pregunta> — pregunta libre a la IA`,
        `${p}traducir <de> <a> <texto> — traducción`,
        `${p}hora [zona] — fecha y hora`,
        `${p}nivel <primaria|secundaria|bachillerato|universidad>`,
        `${p}perfil — tu plan y tus consultas de hoy`,
        `${p}ping — comprueba que respondo`
      ]),
      ...section('👑 Admin', [
        `${p}status — estado del bot`,
        `${p}rank add|remove|info admin|pro|ultra <persona>`
      ]),
      `💡 Para una tarea con fotos: envía las fotos y luego escribe ${p}tarea.`
    ].join('\n');

    const video = loadBanner();
    if (video) await ctx.send({ video, gifPlayback: true, caption: text });
    else await ctx.reply(text);
  }
};
