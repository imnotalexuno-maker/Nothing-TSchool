import { getJSON } from '../services/http.js';
import { clean } from '../core/security.js';

const LANG = /^[a-z]{2}$/i;

export default {
  name: 'traducir',
  desc: 'Traduce un texto',
  usage: '<de> <a> <texto>',
  async run(ctx) {
    const [from = '', to = '', ...rest] = ctx.args;
    const text = clean(rest.join(' '), 400);
    if (!LANG.test(from) || !LANG.test(to) || !text) {
      return ctx.reply(`Uso: ${ctx.prefix}traducir <de> <a> <texto>\nEj: ${ctx.prefix}traducir es en Hola`);
    }
    const q = new URLSearchParams({ q: text, langpair: `${from.toLowerCase()}|${to.toLowerCase()}` });
    const d = await getJSON(`https://api.mymemory.translated.net/get?${q}`);
    await ctx.reply(`🌐 ${d.responseData?.translatedText || 'Sin resultado'}`);
  }
};
