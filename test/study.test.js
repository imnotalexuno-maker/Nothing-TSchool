import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseStudyLines } from '../src/domain/study.js';

test('toma solo las líneas con fecha válida dentro del rango, en orden', () => {
  const text = [
    'Aquí tienes:',
    '- 2026-12-06 | Repasar derivadas',
    '2026-12-03 | Resolver ejercicios de límites',
    '2026-12-20 | fuera de rango',
    '2026-02-31 | fecha inválida',
    '2026-12-04 | ab',
    '2026-12-05 | Integrales por partes'
  ].join('\n');
  const items = parseStudyLines(text, '2026-12-02', '2026-12-15', 10);
  assert.deepEqual(items.map((i) => i.due), ['2026-12-03', '2026-12-05', '2026-12-06']);
  assert.equal(items[0].text, 'Resolver ejercicios de límites');
});

test('respeta el máximo de líneas', () => {
  const text = ['2026-12-03 | a uno', '2026-12-04 | a dos', '2026-12-05 | a tres'].join('\n');
  assert.equal(parseStudyLines(text, '2026-12-02', '2026-12-15', 2).length, 2);
});
