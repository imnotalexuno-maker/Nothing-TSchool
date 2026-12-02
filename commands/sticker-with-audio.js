import { withStickerMetadata } from '../lib/exif.js';
import { MAX_INPUT_BYTES, download, mediaSource } from '../lib/media.js';
import { parseStickerOptions, videoToAudio, videoToSticker } from '../lib/stickers.js';
import { RateLimiter } from '../lib/security.js';

const limiter = new RateLimiter({ max: 6, windowMs: 60_000 });

// WhatsApp no tiene sonido en los stickers. Por eso se envían dos mensajes seguidos:
// el sticker animado y el audio del video como nota de voz.
export default {
  name: 'sticker-with-audio',
  aliases: ['sticker-audio'],
  desc: 'Video con audio: sticker animado y su audio como nota de voz',
  usage: 'nombre: <pack> descripción: <autor>  (en el pie del video, o respondiendo a uno)',
  async run(ctx) {
    const found = mediaSource(ctx, 'videoMessage');
    if (!found) {
      return ctx.reply(
        '🔊 *Sticker con audio*\n' +
        `Envía un video con el pie \`${ctx.prefix}sticker-with-audio\`, o responde a un video.\n` +
        'Se envían dos mensajes: el sticker animado y su audio como nota de voz. El video se recorta a 8 segundos.'
      );
    }
    if (!limiter.allow(ctx.senderNum)) return ctx.reply('⏳ Espera un poco antes de crear otro sticker.');

    const { name, author } = parseStickerOptions(ctx.argText);
    ctx.typing();
    const buf = await download(ctx.sock, found);
    if (buf.length > MAX_INPUT_BYTES) return ctx.reply('El video es muy grande (máximo 16 MB).');

    const webp = await videoToSticker(buf);
    await ctx.send({ sticker: withStickerMetadata(webp, { packName: name, author }) });

    const audio = await videoToAudio(buf);
    if (audio) {
      await ctx.send({ audio, mimetype: 'audio/ogg; codecs=opus', ptt: true });
    } else {
      await ctx.reply('Este video no tiene audio; solo se envió el sticker.');
    }
  }
};
