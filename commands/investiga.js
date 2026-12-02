import { askAI } from '../lib/ai.js';
import { getJSON } from '../lib/http.js';
import { clean } from '../lib/security.js';

// Busca el resumen en Wikipedia en español y la IA lo resume. Si no hay fuente, lo dice.
async function wikiSummary(topic) {
  const title = encodeURIComponent(topic.replace(/\s+/g, '_'));
  try {
    const d = await getJSON(`https://es.wikipedia.org/api/rest_v1/page/summary/${title}`);
    if (!d.extract || d.type === 'disambiguation') return null;
    return { extract: d.extract.slice(0, 1500), url: d.content_urls?.desktop?.page || '' };
  } catch {
    return null;
  }
}

export default {
  name: 'investiga',
  desc: 'Resume un tema con fuente de Wikipedia',
  usage: '<tema>',
  ai: true,
  async run(ctx) {
    const topic = clean(ctx.argText, 120);
    if (!topic) return ctx.reply(`Uso: ${ctx.prefix}investiga <tema>\nEj: ${ctx.prefix}investiga Revolución mexicana`);
    ctx.typing();

    const wiki = await wikiSummary(topic);
    const text = wiki
      ? `Tema: ${topic}.\nFuente (Wikipedia):\n${wiki.extract}\n\nResume lo esencial en 5 viñetas cortas y dime en una frase de qué trata. Usa solo lo que dice la fuente.`
      : `Tema: ${topic}.\nNo encontré una fuente en Wikipedia. Resume lo esencial en 5 viñetas y avisa al final que no hay fuente verificada, para que la persona la confirme.`;

    const answer = await askAI({ text, maxTokens: 700 });
    await ctx.replyLong(wiki ? `${answer}\n\n📚 Fuente: ${wiki.url}` : answer);
  }
};
