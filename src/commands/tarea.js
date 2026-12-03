import { askAI, TUTOR } from '../services/ai.js';
import { takeImages } from '../services/inbox.js';
import { downloadImage, imageSource } from '../services/media.js';
import { clean } from '../core/security.js';
import { LIMITS } from '../domain/plans.js';

const PRO_PHOTOS = '📸 Resolver tareas con fotos es de plan Pro o Ultra. Escríbeme la tarea en texto, o pide a un admin que te active Pro.';

const SYSTEM = [
  TUTOR,
  'Tu trabajo es resolver la tarea que te envían, con texto, fotos o ambos.',
  'Empieza con una línea que diga qué se pide. Después resuelve paso a paso, con el razonamiento claro.',
  'Si hay varias preguntas, numéralas en orden. Cierra con la respuesta final en *negrita*.',
  'En matemáticas, revisa el resultado antes de responder.'
].join(' ');

export default {
  name: 'tarea',
  desc: 'Resuelve una tarea con texto (con fotos en Pro y Ultra)',
  usage: '[indicaciones]',
  async run(ctx) {
    const text = clean(ctx.argText, 2500);
    const maxPhotos = LIMITS[ctx.plan].photos;

    const src = imageSource(ctx);
    if (src && maxPhotos === 0) return ctx.reply(PRO_PHOTOS);
    const current = [];
    if (src) {
      const img = await downloadImage(ctx.sock, src).catch(() => null);
      if (img) current.push(img);
    }
    // Fotos recientes del buzón (se vacía siempre) más la foto de este mensaje, sin pasar el límite del plan.
    const inbox = takeImages(ctx.senderNum, maxPhotos);
    const images = [...inbox.slice(0, Math.max(0, maxPhotos - current.length)), ...current];

    if (!text && !images.length) {
      return ctx.reply(
        `📝 Mándame la tarea así:\n` +
          `• Escribe \`${ctx.prefix}tarea\` y el enunciado, o\n` +
          `• Envía las fotos (una o varias) y luego escribe \`${ctx.prefix}tarea\`, o\n` +
          `• Manda la foto con \`${ctx.prefix}tarea\` en el pie.`
      );
    }

    if (!(await ctx.useAI())) return;
    const n = images.length;
    await ctx.reply(n ? `📸 Recibí ${n === 1 ? 'la foto' : `${n} fotos`}. Ya la estoy resolviendo.` : '✍️ Ya la estoy resolviendo.');
    ctx.typing();

    const prompt = text
      ? `Indicaciones de la persona: ${text}${n ? '\nLa tarea está en las fotos.' : ''}`
      : 'La tarea está en las fotos. Resuélvela.';
    const answer = await askAI({ system: SYSTEM, level: ctx.level, text: prompt, images, maxTokens: 1500, temperature: 0.3 });
    await ctx.replyLong(answer);
  }
};
