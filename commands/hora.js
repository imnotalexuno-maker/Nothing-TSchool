export default {
  name: 'hora',
  desc: 'Fecha y hora en una zona horaria',
  usage: '[zona]',
  async run(ctx) {
    const zone = ctx.args[0] || 'America/Mexico_City';
    if (!/^[A-Za-z_/+-]{3,40}$/.test(zone)) {
      return ctx.reply(`Uso: ${ctx.prefix}hora America/Bogota`);
    }
    let text;
    try {
      text = new Intl.DateTimeFormat('es-MX', {
        timeZone: zone,
        dateStyle: 'full',
        timeStyle: 'medium'
      }).format(new Date());
    } catch {
      return ctx.reply(`Zona no válida. Ejemplo: ${ctx.prefix}hora America/Bogota`);
    }
    await ctx.reply(`🕐 ${zone}\n${text}`);
  }
};
