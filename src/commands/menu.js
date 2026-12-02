import fs from 'fs';
import path from 'path';
import { DAILY_AI, LIMITS, PLAN_NAME, groupCommands, planAtLeast } from '../domain/plans.js';
import { LEVELS } from '../domain/levels.js';
import { ROOT } from '../paths.js';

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

const SECTIONS = [
  { key: 'base', title: '🟢 *Basic*', note: 'incluido para todos' },
  { key: 'pro', title: '🔵 *Pro*', note: 'plan Pro o Ultra' },
  { key: 'ultra', title: '🟣 *Ultra*', note: 'solo plan Ultra' }
];

// Lo que incluye cada plan, en palabras claras.
function perksOf(plan) {
  const l = LIMITS[plan];
  const ai = DAILY_AI[plan] === Infinity ? 'IA sin límite' : `${DAILY_AI[plan]} consultas de IA al día`;
  const photos = l.photos ? `/tarea con ${l.photos} fotos` : '/tarea solo texto';
  const memory = l.memoryMessages ? `/ia recuerda ${l.memoryMessages} mensajes` : null;
  return [ai, photos, memory, `${l.reminders} recordatorios`].filter(Boolean).join(' · ');
}

export default {
  name: 'menu',
  aliases: ['ayuda', 'help'],
  desc: 'Todos los comandos, por plan (Basic, Pro, Ultra)',
  async run(ctx) {
    const p = ctx.prefix;
    const groups = groupCommands(ctx.commands);
    const level = ctx.level ? LEVELS[ctx.level].label : 'sin definir';
    const head = [
      `🎓 *Nothing TSchool* v${version}`,
      `Tu plan: *${PLAN_NAME[ctx.plan]}* · Nivel: ${level}`
    ];

    const body = ['━━━━━━━━━━━━━━━━━━━━', ''];
    for (const { key, title, note } of SECTIONS) {
      const list = groups[key];
      if (!list.length) continue;
      const access = key === 'base' || planAtLeast(ctx.plan, key) ? '✅ incluido en tu plan' : `🔒 requiere ${PLAN_NAME[key]}`;
      body.push(`${title} · ${note} · ${access}`, `_${perksOf(key)}_`);
      for (const cmd of list) body.push(`${p}${cmd.name} — ${cmd.desc}`);
      body.push('');
    }
    if (ctx.isAdmin && groups.admin.length) {
      body.push('🛡️ *Admin*');
      for (const cmd of groups.admin) body.push(`${p}${cmd.name} — ${cmd.desc}`);
      body.push('');
    }
    body.push(`Planes y límites: ${p}info · Tu perfil: ${p}perfil`);

    const video = loadBanner();
    if (video) {
      await ctx.send({ video, gifPlayback: true, caption: head.join('\n') });
      return ctx.replyLong(body.join('\n'));
    }
    return ctx.replyLong([...head, ...body].join('\n'));
  }
};
