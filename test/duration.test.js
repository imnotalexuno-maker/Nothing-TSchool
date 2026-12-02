import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeMinutes, parseDuration } from '../src/domain/duration.js';

test('lee duraciones con unidad pegada o separada', () => {
  assert.deepEqual(parseDuration(['30', 'min', 'estudiar']), { minutes: 30, rest: ['estudiar'] });
  assert.deepEqual(parseDuration(['2h', 'entregar']), { minutes: 120, rest: ['entregar'] });
  assert.deepEqual(parseDuration(['45', 'repasar']), { minutes: 45, rest: ['repasar'] });
});

test('rechaza ceros, más de 24 horas y palabras que no son tiempo', () => {
  assert.equal(parseDuration(['0', 'x']), null);
  assert.equal(parseDuration(['25', 'h', 'x']), null);
  assert.equal(parseDuration(['constructor']), null);
  assert.equal(parseDuration(['hola']), null);
});

test('describe la duración en español', () => {
  assert.equal(describeMinutes(30), 'en 30 min');
  assert.equal(describeMinutes(120), 'en 2 h');
  assert.equal(describeMinutes(90), 'en 1 h 30 min');
});
