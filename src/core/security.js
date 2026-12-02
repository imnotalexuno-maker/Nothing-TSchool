// Utilidades de seguridad: límite de uso, anti-eco y saneado de texto.

export class RateLimiter {
  constructor({ max, windowMs }) {
    this.max = max;
    this.windowMs = windowMs;
    this.hits = new Map();
  }

  allow(key) {
    const now = Date.now();
    const arr = (this.hits.get(key) || []).filter((t) => now - t < this.windowMs);
    arr.push(now);
    this.hits.set(key, arr);
    if (this.hits.size > 5000) this.hits.clear(); // evita crecer sin límite
    return arr.length <= this.max;
  }
}

// IDs de mensajes que envió el propio bot, para no responderse a sí mismo.
const sent = new Set();
export function markSent(id) {
  sent.add(id);
  if (sent.size > 2000) sent.delete(sent.values().next().value);
}
export const wasSent = (id) => sent.has(id);

// "5215512345678:12@s.whatsapp.net" -> "5215512345678"
export function jidToNumber(jid = '') {
  return String(jid).split('@')[0].split(':')[0].replace(/\D/g, '');
}

// Quita caracteres de control y limita largo de texto del usuario.
export const clean = (s, max = 200) =>
  String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
