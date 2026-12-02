import { withStickerMetadata } from '../services/exif.js';
import { MAX_INPUT_BYTES, download, mediaSource } from '../services/media.js';
import { imageToSticker, parseStickerOptions, videoToSticker } from '../services/stickers.js';
import { RateLimiter } from '../core/security.js';
import { bump } from '../store/users.js';

// Conversiones de video son pesadas: máximo 6 por minuto por persona.
const limiter = new RateLimiter({ max: 6, windowMs: 60_000 });

export default {
  name: 'sticker',
  desc: 'Crea un sticker de imagen o animado de video',
  usage: 'nombre: <pack> descripción: <autor>  (en el pie de la foto o video, o respondiendo a uno)',
  async run(ctx) {
    const image = mediaSource(ctx, 'imageMessage');
    const video = image ? null : mediaSource(ctx, 'videoMessage');
    const found = image || video;
    if (!found) {
      return ctx.reply(
        '🎨 *Crear sticker*\n' +
        `• Envía una foto o video con el pie \`${ctx.prefix}sticker\`, o responde a uno.\n` +
        `• Con nombre y autor: \`${ctx.prefix}sticker nombre: Mi pack descripción: Mi nombre\`\n` +
        'El video se recorta a 8 segundos.'
      );
    }
    if (!limiter.allow(ctx.senderNum)) return ctx.reply('⏳ Espera un poco antes de crear otro sticker.');

    const { name, author } = parseStickerOptions(ctx.argText);
    ctx.typing();
    const buf = await download(ctx.sock, found);
    if (buf.length > MAX_INPUT_BYTES) return ctx.reply('El archivo es muy grande (máximo 16 MB).');

    const webp = image ? await imageToSticker(buf) : await videoToSticker(buf);
    await ctx.send({ sticker: withStickerMetadata(webp, { packName: name, author }) });
    bump(ctx.senderNum, 'stickers');
  }
};
