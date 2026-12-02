// Lee las líneas "AAAA-MM-DD | tarea" que devuelve la IA para /estudio y /corregir.
import { parseDate } from './time.js';

export function parseStudyLines(text, from, to, max = 12) {
  const out = [];
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.trim().replace(/^[-*•]\s*/, '');
    const m = line.match(/^(\d{4}-\d{2}-\d{2})\s*\|\s*(\S.{2,159})$/);
    if (!m) continue;
    const [, due, task] = m;
    if (parseDate(due) !== due || due < from || due > to) continue;
    out.push({ due, text: task.trim() });
  }
  return out.sort((a, b) => a.due.localeCompare(b.due)).slice(0, max);
}
