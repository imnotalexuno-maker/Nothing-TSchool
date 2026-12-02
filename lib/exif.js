// Metadatos de sticker de WhatsApp (nombre del pack y autor) dentro de un archivo WebP.
import crypto from 'crypto';

const WA_TAG = 0x5741; // etiqueta EXIF que usa WhatsApp para los datos del pack
const VP8X_EXIF_FLAG = 0x08;

function exifPayload(json) {
  const data = Buffer.from(JSON.stringify(json), 'utf8');
  const head = Buffer.alloc(26);
  head.write('II', 0, 'ascii'); // orden little-endian
  head.writeUInt16LE(42, 2); // marca TIFF
  head.writeUInt32LE(8, 4); // primer IFD
  head.writeUInt16LE(1, 8); // una entrada
  head.writeUInt16LE(WA_TAG, 10);
  head.writeUInt16LE(7, 12); // tipo UNDEFINED
  head.writeUInt32LE(data.length, 14);
  head.writeUInt32LE(26, 18); // los datos empiezan en el byte 26
  head.writeUInt32LE(0, 22); // sin IFD siguiente
  return Buffer.concat([head, data]);
}

function chunk(fourcc, payload) {
  const size = Buffer.alloc(4);
  size.writeUInt32LE(payload.length);
  const pad = payload.length % 2 ? Buffer.alloc(1) : Buffer.alloc(0);
  return Buffer.concat([Buffer.from(fourcc, 'ascii'), size, payload, pad]);
}

function readChunks(buf) {
  const chunks = [];
  let pos = 12; // después de "RIFF" + tamaño + "WEBP"
  while (pos + 8 <= buf.length) {
    const id = buf.toString('ascii', pos, pos + 4);
    const size = buf.readUInt32LE(pos + 4);
    chunks.push({ id, data: buf.subarray(pos + 8, pos + 8 + size) });
    pos += 8 + size + (size % 2);
  }
  return chunks;
}

const readU24 = (b, off) => b[off] | (b[off + 1] << 8) | (b[off + 2] << 16);

function dimensions(chunks) {
  const img = chunks.find((c) => ['VP8 ', 'VP8L', 'VP8X'].includes(c.id));
  if (!img) throw new Error('WebP sin imagen');
  if (img.id === 'VP8X') return { width: 1 + readU24(img.data, 4), height: 1 + readU24(img.data, 7) };
  if (img.id === 'VP8L') {
    const bits = img.data.readUInt32LE(1);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  return { width: img.data.readUInt16LE(6) & 0x3fff, height: img.data.readUInt16LE(8) & 0x3fff };
}

// Devuelve el mismo WebP con el nombre del pack y el autor incrustados.
export function withStickerMetadata(webp, { packName = 'Nothing TSchool', author = 'Nothing TSchool' } = {}) {
  if (webp.toString('ascii', 0, 4) !== 'RIFF' || webp.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error('No es un WebP válido');
  }

  const json = {
    'sticker-pack-id': crypto.randomUUID(),
    'sticker-pack-name': String(packName).slice(0, 128),
    'sticker-pack-publisher': String(author).slice(0, 128),
    emojis: []
  };

  const chunks = readChunks(webp).filter((c) => c.id !== 'EXIF');
  let vp8x = chunks.find((c) => c.id === 'VP8X');
  const body = [];

  if (vp8x) {
    const data = Buffer.from(vp8x.data);
    data[0] |= VP8X_EXIF_FLAG;
    for (const c of chunks) body.push(c.id === 'VP8X' ? chunk('VP8X', data) : chunk(c.id, c.data));
  } else {
    // WebP simple: hay que añadir cabecera VP8X para poder llevar EXIF
    const { width, height } = dimensions(chunks);
    const data = Buffer.alloc(10);
    data[0] = VP8X_EXIF_FLAG;
    data.writeUIntLE(width - 1, 4, 3);
    data.writeUIntLE(height - 1, 7, 3);
    body.push(chunk('VP8X', data));
    for (const c of chunks) body.push(chunk(c.id, c.data));
  }

  body.push(chunk('EXIF', exifPayload(json)));
  const payload = Buffer.concat(body);

  const header = Buffer.alloc(12);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(payload.length + 4, 4);
  header.write('WEBP', 8, 'ascii');
  return Buffer.concat([header, payload]);
}
