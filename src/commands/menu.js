import fs from 'fs';
import path from 'path';
import { renderMenu } from '../domain/menu.js';
import { LEVELS } from '../domain/levels.js';
import { ROOT } from '../paths.js';

const version = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;

export default {
  name: 'menu',
  aliases: ['ayuda', 'help'],
  desc: 'Menú completo en un solo mensaje',
  async run(ctx) {
    const text = renderMenu({
      version,
      plan: ctx.plan,
      level: ctx.level ? LEVELS[ctx.level].label : 'sin definir',
      isAdmin: ctx.isAdmin,
      isPrincipal: ctx.isPrincipal
    });
    // Un único envío: sin banner separado ni división del menú en varios mensajes.
    return ctx.reply(text);
  }
};
