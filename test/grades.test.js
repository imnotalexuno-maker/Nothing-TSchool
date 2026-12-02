import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseGrades, weightedAverage } from '../src/domain/grades.js';

test('promedio simple y con peso', () => {
  const simple = parseGrades(['8', '9', '7.5']);
  assert.equal(weightedAverage(simple.items).toFixed(2), '8.17');
  const weighted = parseGrades(['8:30', '9:20', '7,5:50']);
  assert.equal(weightedAverage(weighted.items).toFixed(2), '7.95');
});

test('rechaza valores fuera de 0 a 10, pesos cero y texto', () => {
  assert.match(parseGrades(['11']).error, /0 a 10/);
  assert.match(parseGrades(['8:0']).error, /peso/);
  assert.match(parseGrades(['ocho']).error, /no es una calificación/);
  assert.match(parseGrades([]).error, /al menos/);
});
