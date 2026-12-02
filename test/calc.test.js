import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calc } from '../lib/calc.js';

test('respeta precedencia y paréntesis', () => {
  assert.equal(calc('2+3*4'), 14);
  assert.equal(calc('(2+3)*4'), 20);
  assert.equal(calc('10 - 4 - 3'), 3);
});

test('potencia asociativa por la derecha y signo antes de la potencia', () => {
  assert.equal(calc('2^3^2'), 512);
  assert.equal(calc('-2^2'), -4);
  assert.equal(calc('2^-1'), 0.5);
});

test('división, módulo y decimales', () => {
  assert.equal(calc('10/4'), 2.5);
  assert.equal(calc('10%4'), 2);
});

test('rechaza expresiones inválidas y resultados infinitos', () => {
  assert.throws(() => calc('2+'));
  assert.throws(() => calc('alert(1)'));
  assert.throws(() => calc('1/0'));
  assert.throws(() => calc('(1+2'));
  assert.throws(() => calc('x'.repeat(101)));
});
