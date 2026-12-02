import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isActive } from '../src/store/config.js';
import { LIMITS, groupCommands, planAtLeast } from '../src/domain/plans.js';

test('un rol con fecha deja de valer después de su día', () => {
  assert.equal(isActive(null, '2026-12-02'), true);
  assert.equal(isActive('2026-12-02', '2026-12-02'), true);
  assert.equal(isActive('2026-12-01', '2026-12-02'), false);
});

test('los planes suben de Basic a Ultra y cada plan tiene límites', () => {
  assert.equal(planAtLeast('ultra', 'pro'), true);
  assert.equal(planAtLeast('base', 'pro'), false);
  assert.ok(LIMITS.base.reminders < LIMITS.pro.reminders && LIMITS.pro.reminders < LIMITS.ultra.reminders);
  assert.ok(LIMITS.base.photos < LIMITS.pro.photos && LIMITS.pro.photos < LIMITS.ultra.photos);
});

test('el menú agrupa cada comando una sola vez, aunque tenga alias', () => {
  const quiz = { name: 'quiz', plan: 'pro' };
  const rank = { name: 'rank', admin: true };
  const ping = { name: 'ping' };
  const estudio = { name: 'estudio', plan: 'ultra' };
  const commands = new Map([['quiz', quiz], ['q', quiz], ['rank', rank], ['ping', ping], ['estudio', estudio]]);
  const groups = groupCommands(commands);
  assert.deepEqual(groups.base.map((c) => c.name), ['ping']);
  assert.deepEqual(groups.pro.map((c) => c.name), ['quiz']);
  assert.deepEqual(groups.ultra.map((c) => c.name), ['estudio']);
  assert.deepEqual(groups.admin.map((c) => c.name), ['rank']);
});
