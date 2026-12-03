import { test } from 'node:test';
import assert from 'node:assert/strict';
import { debeResponder, mencionaPalabra, normalizarComportamiento, promptLibre, validarApodo } from '../src/domain/ia-modo.js';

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
  for (const reservada of ['ia', 'true', 'false', 'null', 'then', 'always', 'behavior', 'reset']) {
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

test('por defecto, "always null" habla como persona normal y "always true" como asistente', () => {
  const persona = promptLibre({ modo: 'todo', comportamiento: null });
  const asistente = promptLibre({ modo: 'palabra', comportamiento: null });
  assert.match(persona, /persona normal de WhatsApp/);
  assert.match(persona, /si eres una IA o una persona, di que eres una IA/);
  assert.match(asistente, /propósito general/);
  assert.match(asistente, /No le digas qué materia estudiar ni qué tarea resolver/);
});

test('un comportamiento personalizado reemplaza el estilo, pero las reglas base siguen al final', () => {
  const texto = promptLibre({ modo: 'todo', comportamiento: 'responde con emojis y muy corto' });
  assert.match(texto, /responde con emojis y muy corto/);
  assert.doesNotMatch(texto, /persona normal de WhatsApp/);
  assert.ok(texto.indexOf('responde con emojis') < texto.indexOf('No inventes datos'));
});

test('el comportamiento se limpia de espacios sobrantes y admite textos largos', () => {
  assert.equal(normalizarComportamiento('  hola   mundo  '), 'hola mundo');
  assert.equal(normalizarComportamiento('   '), '');
  const largo = 'personalidad '.repeat(100);
  assert.equal(normalizarComportamiento(largo), largo.trim());
});
