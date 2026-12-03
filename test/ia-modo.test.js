import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IA_LIBRE, mencionaIA } from '../src/domain/ia-modo.js';

test('reconoce "ia" como palabra suelta, sin importar mayúsculas ni signos', () => {
  assert.equal(mencionaIA('oye ia que hace un triángulo'), true);
  assert.equal(mencionaIA('IA, ayúdame'), true);
  assert.equal(mencionaIA('¿ia?'), true);
  assert.equal(mencionaIA('ia'), true);
});

test('no se activa con palabras que solo contienen "ia"', () => {
  assert.equal(mencionaIA('mi familia llega hoy'), false);
  assert.equal(mencionaIA('la guía de estudio'), false);
  assert.equal(mencionaIA('gracia por todo'), false);
  assert.equal(mencionaIA(''), false);
  assert.equal(mencionaIA(undefined), false);
});

test('la IA libre no decide la materia ni la tarea', () => {
  assert.match(IA_LIBRE, /No le digas qué materia estudiar ni qué tarea resolver/);
});
