import { DAILY_AI, PLAN_NAME } from '../lib/plans.js';
import { LEVELS } from '../lib/levels.js';
import { getLevel, usageToday } from '../lib/users.js';

export default {
  name: 'perfil',
  desc: 'Tu plan, tu nivel y tus consultas de hoy',
  async run(ctx) {
    const limit = DAILY_AI[ctx.plan];
    const level = getLevel(ctx.senderNum);
    await ctx.reply(
      `👤 *Tu cuenta*\n` +
        `Plan: ${PLAN_NAME[ctx.plan]}\n` +
        `Nivel: ${level ? LEVELS[level].label : 'sin definir (/nivel)'}\n` +
        `Consultas de IA hoy: ${usageToday(ctx.senderNum)}/${limit === Infinity ? '∞' : limit}`
    );
  }
};
