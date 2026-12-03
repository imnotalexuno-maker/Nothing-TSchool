import { searchNews } from '../services/news.js';
import { clean } from '../core/security.js';

export default {
  name: 'noticias',
  desc: 'Busca titulares recientes en fuentes de noticias',
  usage: '<tema> [24h|7d|30d]',
  async run(ctx) {
    const args = [...ctx.args];
    const last = (args.at(-1) || '').toLowerCase();
    const span = ['24h', '7d', '30d'].includes(last) ? args.pop().toLowerCase() : '7d';
    const topic = clean(args.join(' '), 120);
    if (!topic) return ctx.reply('Uso: ' + ctx.prefix + 'noticias <tema> [24h|7d|30d]\nEj: ' + ctx.prefix + 'noticias inteligencia artificial 7d');
    ctx.typing();
    try {
      const articles = await searchNews(topic, span, 5);
      if (!articles.length) return ctx.reply('No encontré titulares para ese tema en el periodo indicado.');
      const lines = articles.map((a, i) => {
        const rawDate = String(a.date || '');
        const date = rawDate ? ' · ' + (rawDate.match(/^\\d{8}/) ? rawDate.slice(6, 8) + '/' + rawDate.slice(4, 6) + '/' + rawDate.slice(0, 4) : rawDate) : '';
        return (i + 1) + '. *' + a.title + '*\n   ' + a.domain + date + '\n   ' + a.url;
      });
      return ctx.replyLong('📰 *Noticias: ' + topic + '* · últimos ' + span + '\n\n' + lines.join('\n\n') +
        '\n\n_Fuente de búsqueda: GDELT Project. Abre cada artículo para confirmar el contexto completo._');
    } catch {
      return ctx.reply('No pude consultar el servicio de noticias ahora. Intenta más tarde.');
    }
  }
};
