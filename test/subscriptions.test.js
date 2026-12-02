import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isActive } from '../src/store/config.js';
import { LIMITS, planAtLeast } from '../src/domain/plans.js';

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
