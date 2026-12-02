// Descarga de medios de WhatsApp (directos o citados). Las fotos se pasan a la IA; los videos e
// imágenes a los stickers. Nada se guarda en disco fuera de una carpeta temporal.
import pino from 'pino';
import { downloadMediaMessage, normalizeMessageContent } from '@whiskeysockets/baileys';

const silent = pino({ level: 'silent' });
export const MAX_INPUT_BYTES = 16 * 1024 * 1024; // 16 MB para stickers
const MAX_AI_IMAGE_BYTES = 4 * 1024 * 1024; // fotos para la IA
const AI_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

// Medio del mensaje directo o del mensaje citado. kind: 'imageMessage' o 'videoMessage'.
export function mediaSource(ctx, kind) {
  if (ctx.content?.[kind]) return { key: ctx.m.key, message: ctx.content, info: ctx.content[kind] };
  if (ctx.quoted?.[kind]) {
    const ci = ctx.contextInfo;
    return {
      key: { remoteJid: ctx.jid, id: ci.stanzaId, participant: ci.participant, fromMe: false },
      message: ctx.quoted,
      info: ctx.quoted[kind]
    };
  }
  return null;
}

export const imageSource = (ctx) => mediaSource(ctx, 'imageMessage');

// Descarga el contenido del medio como Buffer.
export async function download(sock, source) {
  const buf = await downloadMediaMessage(
    { key: source.key, message: normalizeMessageContent(source.message) },
    'buffer',
    {},
    { logger: silent, reuploadRequest: sock.updateMediaMessage }
  );
  return Buffer.from(buf);
}

// Foto para la IA: solo JPEG, PNG o WebP y con tope de tamaño. Devuelve { mime, b64 } o null.
export async function downloadImage(sock, source) {
  const mime = source.info?.mimetype || '';
  if (!AI_MIMES.has(mime)) return null;
  if (Number(source.info.fileLength || 0) > MAX_AI_IMAGE_BYTES) return null;
  const buf = await download(sock, source);
  if (buf.length > MAX_AI_IMAGE_BYTES) return null;
  return { mime, b64: buf.toString('base64') };
}
