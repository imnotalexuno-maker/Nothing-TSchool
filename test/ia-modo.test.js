import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IA_LIBRE, debeResponder, mencionaPalabra, validarApodo } from '../src/domain/ia-modo.js';

test('el apodo es una sola palabra de 2 a 20 letras o números, en minúsculas', () => {
  assert.equal(validarApodo('Ayuda'), 'ayuda');
  assert.equal(validarApodo('ayúdame'), 'ayúdame');
  assert.equal(validarApodo('a'), null);
  assert.equal(validarApodo('dos palabras'), null);
  assert.equal(validarApodo('ayuda!'), null);
  assert.equal(validarApodo('x'.repeat(21)), null);
  assert.equal(validarApodo(undefined), null);
});

test('el apodo no puede ser una palabra reservada del comando', () => {
  for (const reservada of ['ia', 'true', 'false', 'null', 'then', 'always']) {
    assert.equal(validarApodo(reservada), null, reservada);
  }
});

test('la palabra aparece suelta, sin importar mayúsculas', () => {
  assert.equal(mencionaPalabra('oye ayuda con esto', 'ayuda'), true);
  assert.equal(mencionaPalabra('oye AYUDA', 'ayuda'), true);
  assert.equal(mencionaPalabra('oye ia que hace', 'ia'), true);
  assert.equal(mencionaPalabra('mi familia llega hoy', 'ia'), false);
  assert.equal(mencionaPalabra('la gracia de dios', 'ia'), false);
  assert.equal(mencionaPalabra('', 'ia'), false);
});

test('en modo palabra responde solo con el apodo, o con "ia" si no hay apodo', () => {
  assert.equal(debeResponder({ modo: 'palabra', apodo: null }, 'oye ia que hace'), true);
  assert.equal(debeResponder({ modo: 'palabra', apodo: 'ayuda' }, 'oye ia que hace'), false);
  assert.equal(debeResponder({ modo: 'palabra', apodo: 'ayuda' }, 'oye ayuda'), true);
});

test('en modo todo responde a cualquier texto; apagado o vacío no responde', () => {
  assert.equal(debeResponder({ modo: 'todo', apodo: null }, 'hola'), true);
  assert.equal(debeResponder({ modo: 'todo', apodo: null }, '   '), false);
  assert.equal(debeResponder({ modo: 'off', apodo: 'ayuda' }, 'oye ayuda'), false);
  assert.equal(debeResponder(null, 'oye ia'), false);
});

test('la IA libre no decide la materia ni la tarea', () => {
  assert.match(IA_LIBRE, /No le digas qué materia estudiar ni qué tarea resolver/);
});
