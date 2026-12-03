// Utilidades de seguridad: límite de uso, anti-eco y saneado de texto.

export class RateLimiter {
  constructor({ max, windowMs, now = () => Date.now(), maxKeys = 5000 }) {
    this.max = max;
    this.windowMs = windowMs;
    this.now = now;
    this.maxKeys = maxKeys;
    this.hits = new Map();
  }

  allow(key) {
    const now = this.now();
    const previous = this.hits.get(key) || [];
    const active = previous.filter((timestamp) => now - timestamp < this.windowMs);

    if (active.length >= this.max) {
      this.hits.set(key, active);
      return false;
    }

    active.push(now);
    this.hits.delete(key);
    this.hits.set(key, active);

    if (this.hits.size > this.maxKeys) {
      for (const [candidate, timestamps] of this.hits) {
        if (!timestamps.some((timestamp) => now - timestamp < this.windowMs)) {
          this.hits.delete(candidate);
        }
        if (this.hits.size <= this.maxKeys) break;
      }
      while (this.hits.size > this.maxKeys) {
        this.hits.delete(this.hits.keys().next().value);
      }
    }
    return true;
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
