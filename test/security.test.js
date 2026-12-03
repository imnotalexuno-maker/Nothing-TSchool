import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RateLimiter, clean, jidToNumber, markSent, wasSent } from '../src/core/security.js';

test('jidToNumber quita el dispositivo y el dominio', () => {
  assert.equal(jidToNumber('5215512345678:12@s.whatsapp.net'), '5215512345678');
  assert.equal(jidToNumber('5215512345678@s.whatsapp.net'), '5215512345678');
  assert.equal(jidToNumber(undefined), '');
});

test('clean quita caracteres de control y recorta el largo', () => {
  assert.equal(clean('ho\u0000la\n'), 'ho la');
  assert.equal(clean('abcdef', 3), 'abc');
});

test('RateLimiter permite el máximo por ventana y luego bloquea', () => {
  const rl = new RateLimiter({ max: 2, windowMs: 10_000 });
  assert.equal(rl.allow('a'), true);
  assert.equal(rl.allow('a'), true);
  assert.equal(rl.allow('a'), false);
  assert.equal(rl.allow('b'), true);
});

test('markSent y wasSent detectan mensajes propios', () => {
  markSent('TEST-ID-1');
  assert.equal(wasSent('TEST-ID-1'), true);
  assert.equal(wasSent('TEST-ID-2'), false);
});

test('RateLimiter conserva ventanas activas y expulsa claves antiguas al llegar al límite', () => {
  let now = 0;
  const rl = new RateLimiter({ max: 1, windowMs: 100, now: () => now, maxKeys: 2 });
  assert.equal(rl.allow('a'), true);
  assert.equal(rl.allow('a'), false);
  assert.equal(rl.allow('b'), true);
  assert.equal(rl.allow('c'), true);
  assert.ok(rl.hits.size <= 2);
  now = 101;
  assert.equal(rl.allow('c'), true);
});
