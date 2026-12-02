import { UNIT_HINT, convert, roundTo } from '../domain/units.js';

export default {
  name: 'convertir',
  desc: 'Convierte longitud, masa, volumen, tiempo, datos y temperatura',
  usage: '<valor> <de> <a>',
  async run(ctx) {
    const args = ctx.args.filter((a) => a.toLowerCase() !== 'a'); // "5 km a mi" o "5 km mi"
    const [raw = '', from = '', to = ''] = args;
    const value = Number(raw.replace(',', '.'));
    if (!raw || !from || !to || !Number.isFinite(value)) {
      return ctx.reply(`Uso: ${ctx.prefix}convertir <valor> <de> <a>\nEj: ${ctx.prefix}convertir 5 km mi\nUnidades: ${UNIT_HINT}`);
    }
    try {
      const out = convert(value, from, to);
      return ctx.reply(`📐 ${raw} ${out.from} = *${roundTo(out.value)} ${out.to}*`);
    } catch (e) {
      return ctx.reply(`⚠️ ${e.message}`);
    }
  }
};
