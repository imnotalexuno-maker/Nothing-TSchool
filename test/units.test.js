import { test } from 'node:test';
import assert from 'node:assert/strict';
import { convert, roundTo } from '../src/domain/units.js';

test('convierte longitud, masa, tiempo y datos', () => {
  assert.equal(roundTo(convert(5, 'km', 'mi').value), 3.10686);
  assert.equal(roundTo(convert(2, 'kg', 'g').value), 2000);
  assert.equal(roundTo(convert(1.5, 'h', 'min').value), 90);
  assert.equal(convert(1, 'GB', 'MB').value, 1024);
});

test('convierte temperaturas con sus etiquetas', () => {
  assert.equal(roundTo(convert(100, 'C', 'F').value), 212);
  assert.equal(roundTo(convert(32, 'F', 'C').value), 0);
  assert.equal(roundTo(convert(0, 'C', 'K').value), 273.15);
  assert.equal(convert(0, 'c', 'f').to, '°F');
});

test('no mezcla magnitudes ni unidades desconocidas', () => {
  assert.throws(() => convert(1, 'km', 'kg'), /magnitudes distintas/);
  assert.throws(() => convert(1, 'parsec', 'm'), /No conozco la unidad/);
  assert.throws(() => convert(1, 'C', 'kg'), /temperatura/);
});
