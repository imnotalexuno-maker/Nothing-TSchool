// Fechas en la zona horaria del bot (por defecto, Ciudad de México).
export const BOT_TZ = process.env.BOT_TZ || 'America/Mexico_City';

// Fecha de hoy como "YYYY-MM-DD" en la zona del bot.
export function todayISO(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: BOT_TZ, year: 'numeric', month: '2-digit', day: '2-digit' })
    .format(now);
}

// Días entre dos fechas "YYYY-MM-DD" (b - a).
export function daysBetween(a, b) {
  const ms = Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

// Acepta "YYYY-MM-DD" o "DD/MM" (o "DD/MM/AAAA"). Devuelve "YYYY-MM-DD" o null.
export function parseDate(input, now = new Date()) {
  const s = String(input || '').trim();
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  let y, mo, d;
  if (m) [, y, mo, d] = m;
  else if ((m = s.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/))) {
    [, d, mo] = m;
    y = m[3] || todayISO(now).slice(0, 4);
  } else return null;

  const iso = `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const check = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(check.getTime()) || check.toISOString().slice(0, 10) !== iso) return null;
  return iso;
}
