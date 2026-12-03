import { pendingOf } from '../store/agenda.js';
import { todayISO, daysBetween } from '../domain/time.js';

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

function parseMonth(value, today) {
  if (!value) return { year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) };
  const m = String(value).match(/^(0?[1-9]|1[0-2])\/(\d{4})$/);
  if (!m) return null;
  return { month: Number(m[1]), year: Number(m[2]) };
}

function buildCalendar(year, month, marked) {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const count = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const offset = (first.getUTCDay() + 6) % 7;
  const cells = Array(offset).fill('  ');
  for (let day = 1; day <= count; day++) {
    const suffix = marked.has(day) ? '*' : ' ';
    cells.push(String(day).padStart(2, ' ') + suffix);
  }
  while (cells.length % 7) cells.push('  ');
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7).join(' '));
  return ['Lu Ma Mi Ju Vi Sa Do', ...weeks].join('\n');
}

export default {
  name: 'calendario',
  aliases: ['calendar'],
  desc: 'Muestra el calendario mensual y tus entregas',
  usage: '[MM/AAAA]',
  async run(ctx) {
    const today = todayISO();
    const selected = parseMonth(ctx.args[0], today);
    if (!selected) return ctx.reply(`Uso: ${ctx.prefix}calendario [MM/AAAA]\nEj: ${ctx.prefix}calendario 12/2026`);
    const { year, month } = selected;
    const prefix = `${year}-${String(month).padStart(2, '0')}-`;
    const tasks = pendingOf(ctx.senderNum).filter((t) => t.due?.startsWith(prefix));
    const marked = new Set(tasks.map((t) => Number(t.due.slice(8, 10))));
    const calendar = buildCalendar(year, month, marked);
    const lines = tasks.map((t) => {
      const d = daysBetween(today, t.due);
      const state = d < 0 ? `vencida hace ${-d} día(s)` : d === 0 ? 'hoy' : d === 1 ? 'mañana' : `en ${d} días`;
      return `• ${t.due.slice(8, 10)}/${String(month).padStart(2, '0')} — ${t.text} (${state})`;
    });
    const note = tasks.length ? `\n\n*Entregas y pendientes*\n${lines.join('\n')}` : '\n\nNo tienes entregas registradas este mes.';
    return ctx.reply(`📅 *Calendario de ${MONTHS[month - 1]} de ${year}*\n\n${calendar}\n\n* = día con pendiente\n\nHoy: ${today.slice(8, 10)}/${today.slice(5, 7)}/${today.slice(0, 4)}${note}`);
  }
};
