// Planes del bot. Basic es gratis; Pro y Ultra se asignan con /rank (con vencimiento opcional).
export const PLAN_NAME = { base: 'Basic', pro: 'Pro', ultra: 'Ultra' };
export const PLAN_RANK = { base: 0, pro: 1, ultra: 2 };

// Consultas de IA por día (zona del bot).
export const DAILY_AI = { base: 10, pro: 60, ultra: Infinity };

// Límites por plan:
//   photos: fotos que /tarea puede leer a la vez (0 = solo texto)
//   reminders: recordatorios activos a la vez
//   memoryMessages: mensajes que /ia recuerda de la conversación (0 = sin memoria)
//   inputChars: texto máximo para /resumen y /corregir
export const LIMITS = {
  base: { photos: 0, reminders: 3, memoryMessages: 0, inputChars: 0 },
  pro: { photos: 4, reminders: 20, memoryMessages: 6, inputChars: 6000 },
  ultra: { photos: 8, reminders: 100, memoryMessages: 12, inputChars: 20000 }
};

export const planAtLeast = (plan, min) => PLAN_RANK[plan] >= PLAN_RANK[min];

// Agrupa los comandos por plan para el menú. Cada comando aparece una vez, aunque tenga alias.
export function groupCommands(commands) {
  const seen = new Set();
  const groups = { base: [], pro: [], ultra: [], admin: [] };
  for (const cmd of commands.values()) {
    if (seen.has(cmd)) continue;
    seen.add(cmd);
    const key = cmd.admin || cmd.principal ? 'admin' : cmd.plan || 'base';
    groups[key].push(cmd);
  }
  for (const list of Object.values(groups)) list.sort((a, b) => a.name.localeCompare(b.name));
  return groups;
}
