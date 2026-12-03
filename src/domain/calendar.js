import { pendingOf } from '../store/agenda.js';
import { BOT_TZ, todayISO } from '../domain/time.js';

const MONTHS = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

function monthDate(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: BOT_TZ, year: 'numeric', month: 'numeric' }).formatToParts(now);
  return {
    year: Number(parts.find((p) => p.type === 'year').value),
    month: Number(parts.find((p) => p.type === 'month').value)
  };
}
export function parseMonth(input, now = new Date()) {
  if (!input) return monthDate(now);
  const m = String(input).match(/^(0?[1-9]|1[0-2])(?:[/-](20\d{2}))?$/);
  if (!m) return null;
  const current = monthDate(now);
  return { month: Number(m[1]), year: Number(m[2] || current.year) };
}
export function renderCalendar({ num, month, year, now = new Date() }) {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const offset = (first.getUTCDay() + 6) % 7;
  const total = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const today = todayISO(now);
  const prefix = year + '-' + String(month).padStart(2, '0') + '-';
  const tasks = pendingOf(num).filter((t) => t.due?.startsWith(prefix));
  const taskDays = new Set(tasks.map((t) => Number(t.due.slice(8, 10))));
  const cells = Array(offset).fill('  ');
  for (let day = 1; day <= total; day++) {
    const marker = taskDays.has(day) ? '•' : ' ';
    const isToday = today === prefix + String(day).padStart(2, '0');
    cells.push((isToday ? '[' : ' ') + String(day).padStart(2, '0') + (isToday ? ']' : marker));
  }
  while (cells.length % 7) cells.push('  ');
  const rows = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7).join(' '));
  const header = '📅 *' + MONTHS[month - 1] + ' ' + year + '*\nLu Ma Mi Ju Vi Sá Do\n' + rows.join('\n');
  const details = tasks.length
    ? '\n\n*Entregas del mes*\n' + tasks.map((t) => '• ' + t.due.slice(8, 10) + '/' + t.due.slice(5, 7) + ' — ' + t.text).join('\n')
    : '\n\nSin entregas registradas este mes.';
  return header + details + '\n\n• = día con entrega · [ ] = hoy';
}
