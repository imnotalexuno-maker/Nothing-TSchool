import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, countdownText, formatISO } from '../src/domain/time.js';

test('cuenta regresiva en días, hoy, mañana y pasado', () => {
  assert.match(countdownText('2026-12-15', 'examen', '2026-12-02'), /Faltan \*13 días\* para examen/);
  assert.match(countdownText('2026-12-03', '', '2026-12-02'), /mañana/);
  assert.match(countdownText('2026-12-02', 'entrega', '2026-12-02'), /hoy/);
  assert.match(countdownText('2026-12-01', 'entrega', '2026-12-02'), /Ya pasó para entrega, hace 1 día/);
});

test('formatea y suma días sin errores de zona horaria', () => {
  assert.equal(formatISO('2026-12-15'), '15/12/2026');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-02-28', 1), '2026-03-01');
});
