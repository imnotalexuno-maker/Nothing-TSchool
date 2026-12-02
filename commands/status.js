export default {
  name: 'status',
  desc: 'Estado del bot',
  admin: true,
  async run(ctx) {
    const up = Math.floor(process.uptime());
    const h = Math.floor(up / 3600);
    const min = Math.floor((up % 3600) / 60);
    const ram = (process.memoryUsage().rss / 1024 / 1024).toFixed(0);
    await ctx.reply(
      `🤖 *Nothing TSchool*\nUptime: ${h} h ${min} min\nRAM: ${ram} MB\nNode: ${process.version}\nComandos: ${ctx.commands.size}\nPrefijo: ${ctx.prefix}`
    );
  }
};
