// Buzón de imágenes: guarda las fotos que el usuario manda al bot en privado,
// para que "/tarea" pueda usarlas aunque el comando llegue después.
// Vive solo en memoria y caduca; nunca se escribe en disco.
const MAX_AGE_MS = 3 * 60_000;
const MAX_IMAGES = 4;
const boxes = new Map(); // senderNum -> [{ mime, b64, at }]

export function addImage(key, image) {
  const now = Date.now();
  const list = (boxes.get(key) || []).filter((i) => now - i.at < MAX_AGE_MS);
  list.push({ ...image, at: now });
  boxes.set(key, list.slice(-MAX_IMAGES));
  if (boxes.size > 500) boxes.clear(); // límite de memoria
}

// Devuelve las imágenes recientes y vacía el buzón.
export function takeImages(key) {
  const now = Date.now();
  const list = (boxes.get(key) || []).filter((i) => now - i.at < MAX_AGE_MS);
  boxes.delete(key);
  return list.map(({ mime, b64 }) => ({ mime, b64 }));
}
