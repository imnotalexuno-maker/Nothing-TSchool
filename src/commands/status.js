import { runtimeDiagnostics } from '../diagnostics/runtime.js';

export default {
  name: 'status',
  desc: 'Estado y diagnóstico local del bot',
  admin: true,
  async run(ctx) {
    const d = runtimeDiagnostics(ctx.commands.size);
    const hours = Math.floor(d.uptimeSeconds / 3600);
    const minutes = Math.floor((d.uptimeSeconds % 3600) / 60);
    await ctx.reply([
      '🤖 *Nothing TSchool · Diagnóstico*',
      `Versión: ${d.version}`,
      `Uptime: ${hours} h ${minutes} min`,
      `RAM: ${d.memoryMb} MB`,
      `Node.js: ${d.node}`,
      `Comandos: ${d.commandCount}`,
      `IA: ${d.aiConfigured ? 'configurada' : 'sin configurar'}`,
      `Datos: ${d.dataDirectory}`,
      `Logs: ${d.logsDirectory}`,
      `Prefijo: ${ctx.prefix}`
    ].join('\n'));
  }
};
