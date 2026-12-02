import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PACK, parseStickerMode, parseStickerOptions } from '../lib/stickers.js';

test('lee nombre y descripción con etiquetas', () => {
  assert.deepEqual(parseStickerOptions('nombre: Ejemplo descripción: Ejemplo2'), { name: 'Ejemplo', author: 'Ejemplo2' });
  assert.deepEqual(parseStickerOptions('name: Mi pack descripcion: Yo'), { name: 'Mi pack', author: 'Yo' });
});

test('acepta el separador | y texto sin etiquetas', () => {
  assert.deepEqual(parseStickerOptions('Mi pack | Mi nombre'), { name: 'Mi pack', author: 'Mi nombre' });
  assert.deepEqual(parseStickerOptions('Solo nombre'), { name: 'Solo nombre', author: DEFAULT_PACK });
});

test('usa valores por defecto cuando no hay texto', () => {
  assert.deepEqual(parseStickerOptions(''), { name: DEFAULT_PACK, author: DEFAULT_PACK });
  assert.deepEqual(parseStickerOptions('nombre: '), { name: DEFAULT_PACK, author: DEFAULT_PACK });
});

test('detecta el modo clip con audio y lo quita del texto', () => {
  assert.deepEqual(parseStickerMode('modo: video nombre: Voz'), { mode: 'video', rest: 'nombre: Voz' });
  assert.deepEqual(parseStickerMode('nombre: Voz'), { mode: 'sticker', rest: 'nombre: Voz' });
  assert.equal(parseStickerMode('modo: clip').mode, 'video');
});
