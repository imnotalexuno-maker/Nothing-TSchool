// Lee una duración al inicio de las palabras: "30 min", "2h", "45" (minutos por defecto).
// Devuelve { minutes, rest } o null. El máximo es 24 horas.
const UNITS = new Map([
  ['m', 1], ['min', 1], ['mins', 1], ['minuto', 1], ['minutos', 1],
  ['h', 60], ['hr', 60], ['hrs', 60], ['hora', 60], ['horas', 60]
]);
export const MAX_MINUTES = 24 * 60;

export function parseDuration(words) {
  const list = words.map(String);
  const m = list[0]?.match(/^(\d{1,4})([a-záéíóú]*)$/i);
  if (!m) return null;
  let unit = m[2].toLowerCase();
  let rest = list.slice(1);
  if (!unit && rest[0] && UNITS.has(rest[0].toLowerCase())) {
    unit = rest[0].toLowerCase();
    rest = rest.slice(1);
  }
  const factor = unit ? UNITS.get(unit) : 1;
  if (!factor) return null;
  const minutes = Number(m[1]) * factor;
  if (!minutes || minutes > MAX_MINUTES) return null;
  return { minutes, rest };
}

// "en 1 h 30 min" para mostrar la duración.
export function describeMinutes(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return ['en', h ? `${h} h` : '', m ? `${m} min` : ''].filter(Boolean).join(' ');
}
