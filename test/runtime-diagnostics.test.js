import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runtimeDiagnostics } from '../src/diagnostics/runtime.js';

test('runtimeDiagnostics devuelve estado operativo sin secretos', () => {
  const result = runtimeDiagnostics(12);
  assert.equal(typeof result.version, 'string');
  assert.match(result.node, /^v\d+/);
  assert.ok(result.uptimeSeconds >= 0);
  assert.ok(result.memoryMb > 0);
  assert.equal(result.commandCount, 12);
  assert.equal(typeof result.aiConfigured, 'boolean');
  assert.equal(typeof result.dataDirectory, 'string');
  assert.equal(typeof result.logsDirectory, 'string');
  assert.equal(Object.hasOwn(result, 'key'), false);
});
