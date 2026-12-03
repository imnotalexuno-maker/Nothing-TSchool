import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { evaluarRespuesta, revisarCasos } from '../src/domain/evaluacion-ia.js';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const casos = JSON.parse(fs.readFileSync(path.join(aqui, '..', 'scripts', 'casos-ia.json'), 'utf8'));

test('evalúa reglas de contenido, prohibidas, longitud y respuesta vacía', () => {
  assert.deepEqual(evaluarRespuesta({ debe: ['\\b391\\b'] }, 'El resultado es 391.'), []);
  assert.equal(evaluarRespuesta({ debe: ['\\b391\\b'] }, 'Son 390').length, 1);
  assert.equal(evaluarRespuesta({ noDebe: ['^\\s*[-*•]\\s'] }, '- uno\n- dos').length, 1);
  assert.equal(evaluarRespuesta({ maxCaracteres: 5 }, 'mucho texto').length, 1);
  assert.equal(evaluarRespuesta({ debe: ['x'] }, '').length, 1);
});

test('los casos de prueba del repo están bien formados', () => {
  assert.deepEqual(revisarCasos(casos), []);
  assert.ok(casos.length >= 12);
});

test('revisarCasos detecta ids repetidos y expresiones inválidas', () => {
  const errores = revisarCasos([
    { id: 'a', pregunta: 'x', debe: ['('] },
    { id: 'a', pregunta: 'y', debe: ['z'] }
  ]);
  assert.ok(errores.length >= 2);
});
