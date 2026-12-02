import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DAILY_AI, planAtLeast } from '../src/domain/plans.js';
import { LEVEL_KEYS, levelPrompt } from '../src/domain/levels.js';

test('Ultra incluye Pro, y Pro incluye Base', () => {
  assert.equal(planAtLeast('ultra', 'pro'), true);
  assert.equal(planAtLeast('pro', 'pro'), true);
  assert.equal(planAtLeast('base', 'pro'), false);
  assert.equal(planAtLeast('pro', 'base'), true);
});

test('los límites diarios van de Base a Ultra', () => {
  assert.ok(DAILY_AI.base < DAILY_AI.pro);
  assert.equal(DAILY_AI.ultra, Infinity);
});

test('hay cuatro niveles y cada uno pone su etiqueta en el prompt', () => {
  assert.deepEqual(LEVEL_KEYS, ['primaria', 'secundaria', 'bachillerato', 'universidad']);
  assert.match(levelPrompt('primaria'), /Nivel de la persona: Primaria/);
  assert.match(levelPrompt('universidad'), /Universidad/);
  assert.equal(levelPrompt(null), '');
  assert.equal(levelPrompt('kinder'), '');
});
