// Descarga de imágenes de WhatsApp para enviarlas a la IA. Solo JPEG, PNG y WebP, con tope de tamaño.
import pino from 'pino';
import { downloadMediaMessage, normalizeMessageContent } from '@whiskeysockets/baileys';

const silent = pino({ level: 'silent' });
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

// Imagen del mensaje directo o del mensaje citado. Devuelve null si no hay.
export function imageSource(ctx) {
  if (ctx.content?.imageMessage) return { key: ctx.m.key, message: ctx.content, info: ctx.content.imageMessage };
  if (ctx.quoted?.imageMessage) {
    const ci = ctx.contextInfo;
    return {
      key: { remoteJid: ctx.jid, id: ci.stanzaId, participant: ci.participant, fromMe: false },
      message: ctx.quoted,
      info: ctx.quoted.imageMessage
    };
  }
  return null;
}

// Descarga una imagen y la devuelve en base64. Devuelve null si no es válida o es muy grande.
export async function downloadImage(sock, source) {
  const mime = source.info?.mimetype || '';
  if (!MIMES.has(mime)) return null;
  if (Number(source.info.fileLength || 0) > MAX_IMAGE_BYTES) return null;
  const buf = await downloadMediaMessage(
    { key: source.key, message: normalizeMessageContent(source.message) },
    'buffer',
    {},
    { logger: silent, reuploadRequest: sock.updateMediaMessage }
  );
  if (!buf || buf.length > MAX_IMAGE_BYTES) return null;
  return { mime, b64: Buffer.from(buf).toString('base64') };
}
