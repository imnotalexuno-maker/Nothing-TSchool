import { renderMenu } from '../domain/menu.js';
import { LEVELS } from '../domain/levels.js';
import { ROOT } from '../paths.js';
import fs from 'fs';
import path from 'path';

const version = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;

export default {
  name: 'menu',
  aliases: ['ayuda', 'help'],
  desc: 'Menú completo de comandos',
  async run(ctx) {
    return ctx.replyLong(renderMenu({
      version,
      plan: ctx.plan,
      level: ctx.level ? LEVELS[ctx.level].label : 'sin definir',
      isAdmin: ctx.isAdmin,
      isPrincipal: ctx.isPrincipal,
      prefix: ctx.prefix
    }));
  }
};
