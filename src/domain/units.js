// Conversión de unidades comunes. Cada magnitud tiene una unidad de referencia y el factor de cada unidad.
// La memoria de datos usa potencias de 1024 (1 KB = 1024 B).
const GROUPS = {
  longitud: { m: 1, mm: 0.001, cm: 0.01, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 },
  masa: { mg: 1e-6, g: 0.001, kg: 1, t: 1000, lb: 0.45359237, oz: 0.028349523125 },
  volumen: { ml: 0.001, cl: 0.01, l: 1, taza: 0.2365882365, gal: 3.785411784 },
  tiempo: { s: 1, min: 60, h: 3600, d: 86400, sem: 604800 },
  datos: { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4 }
};
const TEMP = new Set(['c', 'f', 'k']);

const INDEX = new Map();
for (const [group, units] of Object.entries(GROUPS)) {
  for (const [unit, factor] of Object.entries(units)) INDEX.set(unit.toLowerCase(), { group, unit, factor });
}

export const UNIT_HINT =
  'longitud (mm, cm, m, km, in, ft, yd, mi), masa (mg, g, kg, t, lb, oz), volumen (ml, cl, l, taza, gal), ' +
  'tiempo (s, min, h, d, sem), datos (B, KB, MB, GB, TB), temperatura (C, F, K)';

const tempLabel = (u) => (u === 'K' ? 'K' : `°${u}`);

function toKelvin(v, u) {
  if (u === 'c') return v + 273.15;
  if (u === 'f') return ((v - 32) * 5) / 9 + 273.15;
  return v;
}

function fromKelvin(k, u) {
  if (u === 'c') return k - 273.15;
  if (u === 'f') return ((k - 273.15) * 9) / 5 + 32;
  return k;
}

// Devuelve { value, from, to } con las etiquetas de la unidad. Lanza error si no se puede convertir.
export function convert(value, from, to) {
  const a = from.toLowerCase();
  const b = to.toLowerCase();
  if (TEMP.has(a) || TEMP.has(b)) {
    if (!(TEMP.has(a) && TEMP.has(b))) throw new Error('La temperatura solo se convierte a otra temperatura (C, F, K).');
    return { value: fromKelvin(toKelvin(value, a), b), from: tempLabel(a.toUpperCase()), to: tempLabel(b.toUpperCase()) };
  }
  const x = INDEX.get(a);
  const y = INDEX.get(b);
  if (!x) throw new Error(`No conozco la unidad "${from}".`);
  if (!y) throw new Error(`No conozco la unidad "${to}".`);
  if (x.group !== y.group) throw new Error(`No puedo pasar ${x.unit} a ${y.unit}: son de magnitudes distintas.`);
  return { value: (value * x.factor) / y.factor, from: x.unit, to: y.unit };
}

// Cifras significativas para mostrar un resultado.
export const roundTo = (x) => (Number.isInteger(x) ? x : Number(x.toPrecision(6)));
