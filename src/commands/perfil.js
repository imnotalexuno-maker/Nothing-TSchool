import { DAILY_AI, PLAN_NAME } from '../domain/plans.js';
import { LEVELS } from '../domain/levels.js';
import { daysBetween, todayISO } from '../domain/time.js';
import * as cfg from '../store/config.js';
import { statsOf } from '../store/agenda.js';
import { getProfile } from '../store/users.js';

export default {
  name: 'perfil',
  aliases: ['profile'],
  desc: 'Tu perfil: plan, nivel, uso y estadísticas',
  async run(ctx) {
    const p = getProfile(ctx.senderNum);
    const agenda = statsOf(ctx.senderNum);
    const limit = DAILY_AI[ctx.plan];

    const roles = [
      ctx.isPrincipal && 'dueño',
      cfg.hasRole('admin', ctx.senderNum) && 'admin',
      cfg.hasRole('pro', ctx.senderNum) && 'Pro',
      cfg.hasRole('ultra', ctx.senderNum) && 'Ultra'
    ].filter(Boolean);

    const since = p.firstSeen
      ? `${p.firstSeen} (hace ${daysBetween(p.firstSeen, todayISO())} días)`
      : 'hoy';

    await ctx.reply(
      [
        '👤 *Tu perfil*',
        '━━━━━━━━━━━━━━━━━━━━',
        '',
        '*Cuenta*',
        `• Plan: ${PLAN_NAME[ctx.plan]}`,
        `• Roles: ${roles.length ? roles.join(', ') : 'ninguno extra'}`,
        `• Nivel: ${p.level ? LEVELS[p.level].label : 'sin definir (/nivel)'}`,
        `• En el bot desde: ${since}`,
        '',
        '*Hoy*',
        `• Consultas de IA: ${p.usageToday}/${limit === Infinity ? '∞' : limit}`,
        '',
        '*Historial*',
        `• Comandos usados: ${p.commands}`,
        `• Consultas de IA: ${p.totalAI}`,
        `• Stickers creados: ${p.stickers}`,
        '',
        '*Agenda*',
        `• Pendientes: ${agenda.pending} · Hechas: ${agenda.done}`
      ].join('\n')
    );
  }
};
