import { LEVEL_KEYS } from '../domain/levels.js';
import { renderLibros } from '../domain/libros.js';

const uso = (prefix) => `Uso: ${prefix}libros [primaria|secundaria] [grado]\nEj: ${prefix}libros primaria 3`;

export default {
  name: 'libros',
  desc: 'Libros de texto oficiales (CONALITEG) de tu nivel y grado, con enlace',
  usage: '[nivel] [grado]',
  async run(ctx) {
    let nivel = null;
    let grado = null;
    for (const w of ctx.args.map((x) => x.toLowerCase())) {
      if (LEVEL_KEYS.includes(w)) nivel = w;
      else if (/^[1-6][°º]?$/.test(w)) grado = w[0];
      else return ctx.reply(uso(ctx.prefix));
    }
    nivel ??= ctx.level;
    if (!nivel) return ctx.reply(uso(ctx.prefix));
    return ctx.replyLong(renderLibros(nivel, grado, ctx.prefix));
  }
};
