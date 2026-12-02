export default {
  name: 'ping',
  desc: 'Comprueba que el bot responde',
  async run(ctx) {
    const ms = Math.max(Date.now() - Number(ctx.m.messageTimestamp) * 1000, 0);
    await ctx.reply(`🏓 Pong! (${ms} ms)`);
  }
};
