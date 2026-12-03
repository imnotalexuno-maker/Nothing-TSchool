import { test } from 'node:test';
import assert from 'node:assert/strict';
import { userMessageFor, currentDateContext, extractInteractionText, shouldUseFallback } from '../src/services/ai.js';
import { recall, remember, forget } from '../src/services/chat.js';

test('traduce errores de la API a mensajes claros', () => {
  assert.match(userMessageFor({ status: 404 }), /npm run setup:ia/);
  assert.match(userMessageFor({ status: 403 }), /API key/);
  assert.match(userMessageFor({ status: 429 }), /cuota/);
  assert.match(userMessageFor({ status: 503 }), /no responde bien/);
  assert.match(userMessageFor({ name: 'TimeoutError' }), /tardó demasiado/);
  assert.match(userMessageFor(new Error('red caída')), /No pude conectarme/);
});

test('la memoria de /ia guarda solo los últimos mensajes y se puede borrar', () => {
  forget('5215500000009');
  remember('5215500000009', 0, 'hola', 'hola!');
  assert.deepEqual(recall('5215500000009'), []);
  remember('5215500000009', 4, 'uno', 'r1');
  remember('5215500000009', 4, 'dos', 'r2');
  remember('5215500000009', 4, 'tres', 'r3');
  assert.deepEqual(recall('5215500000009').map((m) => m.content), ['dos', 'r2', 'tres', 'r3']);
  forget('5215500000009');
  assert.deepEqual(recall('5215500000009'), []);
});

test('el contexto temporal incluye fecha y zona horaria del bot', () => {
  const context = currentDateContext(new Date('2026-12-03T12:00:00Z'));
  assert.match(context, /America\/Mexico_City/);
  assert.match(context, /2026/);
});

test('extrae texto de la respuesta nativa de Interactions API', () => {
  assert.equal(extractInteractionText({ steps: [
    { type: 'thought', content: [] },
    { type: 'model_output', content: [{ type: 'text', text: 'Hola' }] }
  ] }), 'Hola');
});

test('solo activa el modelo alternativo ante errores temporales del servidor', () => {
  for (const status of [500, 502, 503, 504]) assert.equal(shouldUseFallback(status), true);
  for (const status of [400, 401, 403, 404, 429]) assert.equal(shouldUseFallback(status), false);
});
