import { test } from 'node:test';
import assert from 'node:assert/strict';
import { userMessageFor } from '../src/services/ai.js';
import { recall, remember, forget } from '../src/services/chat.js';

test('traduce errores de la API a mensajes claros', () => {
  assert.match(userMessageFor({ status: 404 }), /npm run setup:ia/);
  assert.match(userMessageFor({ status: 403 }), /API key/);
  assert.match(userMessageFor({ status: 429 }), /saturada/);
  assert.match(userMessageFor({ status: 503 }), /no responde bien/);
  assert.match(userMessageFor({ name: 'TimeoutError' }), /tardó demasiado/);
  assert.match(userMessageFor(new Error('red caída')), /No pude conectarme/);
});

test('la memoria de /ia guarda solo los últimos mensajes y se puede borrar', () => {
  forget('5215500000009');
  remember('5215500000009', 0, 'hola', 'hola!'); // sin memoria no guarda nada
  assert.deepEqual(recall('5215500000009'), []);
  remember('5215500000009', 4, 'uno', 'r1');
  remember('5215500000009', 4, 'dos', 'r2');
  remember('5215500000009', 4, 'tres', 'r3');
  assert.deepEqual(recall('5215500000009').map((m) => m.content), ['dos', 'r2', 'tres', 'r3']);
  forget('5215500000009');
  assert.deepEqual(recall('5215500000009'), []);
});
