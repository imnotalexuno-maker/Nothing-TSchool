import { askAI, TUTOR } from '../lib/ai.js';
import { takeImages } from '../lib/inbox.js';
import { downloadImage, imageSource } from '../lib/media.js';
import { clean } from '../lib/security.js';

const SYSTEM = [
  TUTOR,
  'Tu trabajo es resolver la tarea que te envían, con texto, fotos o ambos.',
  'Empieza con una línea que diga qué se pide. Después resuelve paso a paso, con el razonamiento claro.',
  'Si hay varias preguntas, numéralas en orden. Cierra con la respuesta final en *negrita*.',
  'En matemáticas, revisa el resultado antes de responder.'
].join(' ');

export default {
  name: 'tarea',
  desc: 'Resuelve una tarea con texto y/o fotos',
  usage: '[indicaciones] (con fotos enviadas antes o en el mismo mensaje)',
  ai: true,
  async run(ctx) {
    const text = clean(ctx.argText, 2500);

    // Prioridad: foto en este mensaje o citada; si no hay, las fotos recientes del buzón.
    let images = [];
    const src = imageSource(ctx);
    if (src) {
      const img = await downloadImage(ctx.sock, src).catch(() => null);
      if (img) images = [img];
    }
    if (!images.length) images = takeImages(ctx.senderNum);

    if (!text && !images.length) {
      return ctx.reply(
        '📝 Mándame la tarea así:\n' +
          '• Escribe `/tarea` y el enunciado, o\n' +
          '• Envía las fotos (una o varias) y luego escribe `/tarea`, o\n' +
          '• Manda la foto con `/tarea` en el pie.'
      );
    }

    const n = images.length;
    await ctx.reply(n ? `📸 Recibí ${n === 1 ? 'la foto' : `${n} fotos`}. Ya la estoy resolviendo.` : '✍️ Ya la estoy resolviendo.');
    ctx.typing();

    const prompt = text
      ? `Indicaciones de la persona: ${text}${n ? '\nLa tarea está en las fotos.' : ''}`
      : 'La tarea está en las fotos. Resuélvela.';
    const answer = await askAI({ system: SYSTEM, text: prompt, images, maxTokens: 1500 });
    await ctx.replyLong(answer);
  }
};
