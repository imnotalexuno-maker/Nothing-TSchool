import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseMonth } from '../src/domain/calendar.js';

test('el calendario acepta mes/año y mes simple', () => {
  assert.deepEqual(parseMonth('12/2026'), { month: 12, year: 2026 });
  assert.deepEqual(parseMonth('3-2027'), { month: 3, year: 2027 });
  assert.equal(parseMonth('13/2026'), null);
  assert.equal(parseMonth('enero'), null);
});
