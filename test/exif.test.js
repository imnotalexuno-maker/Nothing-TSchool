import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withStickerMetadata } from '../src/services/exif.js';

// WebP mínimo (VP8L 1x1) sin metadatos
function minimalWebp() {
  const payload = Buffer.concat([
    Buffer.from('VP8L', 'ascii'),
    Buffer.from([5, 0, 0, 0]), // tamaño del bloque
    Buffer.from([0x2f, 0, 0, 0, 0]), // firma VP8L + 1x1
    Buffer.alloc(1) // relleno para tamaño par
  ]);
  const header = Buffer.alloc(12);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(payload.length + 4, 4);
  header.write('WEBP', 8, 'ascii');
  return Buffer.concat([header, payload]);
}

function chunkIds(buf) {
  const ids = [];
  let pos = 12;
  while (pos + 8 <= buf.length) {
    ids.push(buf.toString('ascii', pos, pos + 4));
    const size = buf.readUInt32LE(pos + 4);
    pos += 8 + size + (size % 2);
  }
  return ids;
}

test('añade VP8X con bandera EXIF y un chunk EXIF al inicio', () => {
  const out = withStickerMetadata(minimalWebp(), { packName: 'Mi pack', author: 'Yo' });
  const ids = chunkIds(out);
  assert.equal(ids[0], 'VP8X');
  assert.ok(ids.includes('EXIF'));
  assert.equal(out.toString('ascii', 0, 4), 'RIFF');
  assert.equal(out.toString('ascii', 8, 12), 'WEBP');
  assert.equal(out.readUInt32LE(4), out.length - 8);
  assert.equal(out[20] & 0x08, 0x08);
});

test('el nombre del pack y el autor quedan dentro del EXIF', () => {
  const out = withStickerMetadata(minimalWebp(), { packName: 'Mi pack', author: 'Autor X' });
  const text = out.toString('utf8');
  assert.ok(text.includes('"sticker-pack-name":"Mi pack"'));
  assert.ok(text.includes('"sticker-pack-publisher":"Autor X"'));
});

test('rechaza datos que no son WebP', () => {
  assert.throws(() => withStickerMetadata(Buffer.from('no soy webp')), /WebP/);
});
