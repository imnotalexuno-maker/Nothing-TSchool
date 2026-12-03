import fs from 'fs';
import path from 'path';
import { renderMenu } from '../domain/menu.js';
import { LEVELS } from '../domain/levels.js';
import { ROOT } from '../paths.js';

const IMAGE = path.join(ROOT, 'assets', 'menu-image.jpg');
const version = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;

let image;
function loadImage() {
  if (image === undefined) {
    try {
      image = fs.readFileSync(IMAGE);
    } catch {
      image = null;
    }
  }
  return image;
}

export default {
  name: 'menu',
  aliases: ['ayuda', 'help'],
  desc: 'Menú con imagen y texto',
  async run(ctx) {
    const data = {
      version,
      plan: ctx.plan,
      level: ctx.level ? LEVELS[ctx.level].label : 'sin definir',
      isAdmin: ctx.isAdmin,
      isPrincipal: ctx.isPrincipal
    };

    const media = loadImage();
    if (media) {
      await ctx.send({ image: media });
    }

    return ctx.replyLong(renderMenu(data));
  }
};
