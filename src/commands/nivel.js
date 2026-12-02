import { LEVELS, LEVEL_KEYS } from '../domain/levels.js';
import { getLevel, setLevel } from '../store/users.js';

export default {
  name: 'nivel',
  desc: 'Tu nivel educativo: ajusta las explicaciones',
  usage: 'primaria|secundaria|bachillerato|universidad|ninguno',
  async run(ctx) {
    const arg = (ctx.args[0] || '').toLowerCase();
    const current = getLevel(ctx.senderNum);

    if (!arg) {
      const label = current ? LEVELS[current].label : 'sin definir';
      return ctx.reply(`🎓 Tu nivel: *${label}*\nCámbialo con: ${ctx.prefix}nivel primaria | secundaria | bachillerato | universidad`);
    }
    if (arg === 'ninguno') {
      setLevel(ctx.senderNum, null);
      return ctx.reply('✅ Nivel quitado. Las respuestas serán generales.');
    }
    if (!LEVEL_KEYS.includes(arg)) {
      return ctx.reply(`Uso: ${ctx.prefix}nivel primaria | secundaria | bachillerato | universidad`);
    }
    setLevel(ctx.senderNum, arg);
    return ctx.reply(`✅ Nivel: *${LEVELS[arg].label}*. Así explicaré tus tareas y temas.`);
  }
};
