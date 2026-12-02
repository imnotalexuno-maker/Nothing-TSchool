import fs from 'fs';
import path from 'path';
import { renderMenu } from '../domain/menu.js';
import { LEVELS } from '../domain/levels.js';
import { ROOT } from '../paths.js';

const BANNER = path.join(ROOT, 'assets', 'banner.mp4');
const version = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;

// El banner se carga una sola vez. Si no existe, el menú se envía como texto.
let banner;
function loadBanner() {
  if (banner === undefined) {
    try {
      banner = fs.readFileSync(BANNER);
    } catch {
      banner = null;
    }
  }
  return banner;
}

export default {
  name: 'menu',
  aliases: ['ayuda', 'help'],
  desc: 'Menú por categorías con banner',
  async run(ctx) {
    const text = renderMenu({
      version,
      plan: ctx.plan,
      level: ctx.level ? LEVELS[ctx.level].label : 'sin definir',
      isAdmin: ctx.isAdmin,
      isPrincipal: ctx.isPrincipal
    });

    const video = loadBanner();
    if (video) {
      const lines = text.split('\n');
      const caption = lines.slice(0, 2).join('\n');
      const body = lines.slice(2).join('\n');
      await ctx.send({ video, gifPlayback: true, caption });
      return ctx.replyLong(body);
    }

    return ctx.replyLong(text);
  }
};
