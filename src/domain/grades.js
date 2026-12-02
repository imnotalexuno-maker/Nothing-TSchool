// Promedio de calificaciones de 0 a 10. Cada una puede llevar peso: "8:30" es 8 con peso 30.
const GRADE_RE = /^(\d{1,2}(?:[.,]\d{1,2})?)(?::(\d{1,3}(?:[.,]\d{1,2})?))?$/;
export const MAX_GRADES = 40;

export function parseGrades(words) {
  if (!words.length) return { error: 'Escribe al menos una calificación.' };
  if (words.length > MAX_GRADES) return { error: `Máximo ${MAX_GRADES} calificaciones.` };
  const items = [];
  for (const w of words) {
    const m = String(w).match(GRADE_RE);
    if (!m) return { error: `"${w}" no es una calificación válida. Usa números como 8 o 7.5.` };
    const value = Number(m[1].replace(',', '.'));
    const weight = m[2] ? Number(m[2].replace(',', '.')) : 1;
    if (value > 10) return { error: 'Las calificaciones van de 0 a 10.' };
    if (weight <= 0) return { error: 'El peso tiene que ser mayor que 0.' };
    items.push({ value, weight });
  }
  return { items };
}

export function weightedAverage(items) {
  const totalWeight = items.reduce((sum, i) => sum + i.weight, 0);
  return items.reduce((sum, i) => sum + i.value * i.weight, 0) / totalWeight;
}
