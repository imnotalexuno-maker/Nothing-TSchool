import fs from 'fs';
import path from 'path';
import { renderMenu, renderMenuCaption } from '../domain/menu.js';
import { LEVELS } from '../domain/levels.js';
import { ROOT } from '../paths.js';

const POSTER = path.join(ROOT, 'assets', 'menu-poster.jpg');
const version = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;

let poster;
function loadPoster() {
  if (poster === undefined) {
    try {
      poster = fs.readFileSync(POSTER);
    } catch {
      poster = null;
    }
  }
  return poster;
}

export default {
  name: 'menu',
  aliases: ['ayuda', 'help'],
  desc: 'Menú completo en una sola imagen',
  async run(ctx) {
    const data = {
      version,
      plan: ctx.plan,
      level: ctx.level ? LEVELS[ctx.level].label : 'sin definir',
      isAdmin: ctx.isAdmin,
      isPrincipal: ctx.isPrincipal
    };

    const image = loadPoster();
    if (image) {
      const caption = renderMenuCaption(data);
      return ctx.send({ image, caption });
    }

    return ctx.replyLong(renderMenu(data));
  }
};
