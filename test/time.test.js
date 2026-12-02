import { test } from 'node:test';
import assert from 'node:assert/strict';
import { daysBetween, parseDate } from '../src/domain/time.js';
import { splitText } from '../src/core/text.js';

test('parseDate acepta AAAA-MM-DD y DD/MM', () => {
  assert.equal(parseDate('2026-12-15'), '2026-12-15');
  assert.equal(parseDate('15/12', new Date('2026-12-01T12:00:00Z')), '2026-12-15');
  assert.equal(parseDate('15/12/2027'), '2027-12-15');
});

test('parseDate rechaza fechas que no existen o texto libre', () => {
  assert.equal(parseDate('2026-02-30'), null);
  assert.equal(parseDate('31/02/2026'), null);
  assert.equal(parseDate('ensayo'), null);
  assert.equal(parseDate(''), null);
});

test('daysBetween cuenta días completos', () => {
  assert.equal(daysBetween('2026-12-01', '2026-12-15'), 14);
  assert.equal(daysBetween('2026-12-10', '2026-12-01'), -9);
  assert.equal(daysBetween('2026-12-01', '2026-12-01'), 0);
});

test('splitText corta textos largos y no pierde contenido', () => {
  const long = Array.from({ length: 400 }, (_, i) => `Línea ${i} con algo de texto`).join('\n');
  const parts = splitText(long, 1000);
  assert.ok(parts.length > 1);
  assert.ok(parts.every((p) => p.length <= 1000));
  assert.equal(parts.join('\n').replace(/\s+/g, ' ').trim(), long.replace(/\s+/g, ' ').trim());
});

test('splitText deja textos cortos en un solo trozo', () => {
  assert.deepEqual(splitText('hola', 100), ['hola']);
  assert.deepEqual(splitText('', 100), []);
});
