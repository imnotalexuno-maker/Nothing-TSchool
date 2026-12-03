import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prefixForChat } from '../src/domain/chat-prefix.js';
import { parseAlwaysMode } from '../src/domain/ia-modo.js';

test('usa # en privados y / en grupos', () => {
  assert.equal(prefixForChat(false), '#');
  assert.equal(prefixForChat(true), '/');
});

test('activa respuestas automáticas en privado con true but private', () => {
  assert.deepEqual(parseAlwaysMode(['always', 'true', 'but', 'private'], false), {
    mode: 'todo', apodo: null
  });
});

test('no permite true but private en grupos', () => {
  assert.deepEqual(parseAlwaysMode(['always', 'true', 'but', 'private'], true), {
    error: 'private-only'
  });
});

test('true conserva el modo por palabra y false lo apaga', () => {
  assert.deepEqual(parseAlwaysMode(['always', 'true'], false), { mode: 'palabra', apodo: null });
  assert.deepEqual(parseAlwaysMode(['always', 'false'], false), { mode: 'off', apodo: null });
});

test('status consulta el modo sin modificarlo', () => {
  assert.deepEqual(parseAlwaysMode(['always', 'status'], false), { action: 'status' });
});

test('los grupos no pueden activar el modo de respuesta a todos', () => {
  assert.deepEqual(parseAlwaysMode(['always', 'null'], true), { error: 'group-all' });
});

test('rechaza parámetros extra en el modo privado', () => {
  assert.deepEqual(parseAlwaysMode(['always', 'true', 'but', 'private', 'extra'], false), {
    error: 'private-only'
  });
});
