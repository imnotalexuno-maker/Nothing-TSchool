import { askAI } from '../services/ai.js';
import { getJSON } from '../services/http.js';
import { clean } from '../core/security.js';

// Busca el resumen en Wikipedia en español. Si el título exacto no existe, usa la búsqueda de Wikipedia.
async function summaryOf(title) {
  const d = await getJSON(`https://es.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/\s+/g, '_'))}`);
  if (!d.extract || d.type === 'disambiguation') return null;
  return { extract: d.extract.slice(0, 1500), url: d.content_urls?.desktop?.page || '' };
}

async function wikiSummary(topic) {
  try {
    const direct = await summaryOf(topic);
    if (direct) return direct;
  } catch {
    /* sin coincidencia exacta: se intenta con la búsqueda */
  }
  try {
    const q = new URLSearchParams({ action: 'opensearch', search: topic, limit: '1', namespace: '0', format: 'json' });
    const [, titles] = await getJSON(`https://es.wikipedia.org/w/api.php?${q}`);
    if (titles?.[0]) return await summaryOf(titles[0]);
  } catch {
    /* sin resultados */
  }
  return null;
}

export default {
  name: 'investiga',
  aliases: ['investigar'],
  desc: 'Resume un tema con fuente de Wikipedia',
  usage: '<tema>',
  async run(ctx) {
    const topic = clean(ctx.argText, 120);
    if (!topic) return ctx.reply(`Uso: ${ctx.prefix}investiga <tema>\nEj: ${ctx.prefix}investiga Revolución mexicana`);
    if (!(await ctx.useAI())) return;
    ctx.typing();

    const wiki = await wikiSummary(topic);
    const text = wiki
      ? `Tema: ${topic}.\nFuente (Wikipedia):\n${wiki.extract}\n\nResume lo esencial en 5 viñetas cortas y dime en una frase de qué trata. Usa solo lo que dice la fuente.`
      : `Tema: ${topic}.\nNo encontré una fuente en Wikipedia. Resume lo esencial en 5 viñetas y avisa al final que no hay fuente verificada, para que la persona la confirme.`;

    const answer = await askAI({ level: ctx.level, text, maxTokens: 700 });
    await ctx.replyLong(wiki ? `${answer}\n\n📚 Fuente: ${wiki.url}` : answer);
  }
};
