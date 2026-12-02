// Qué incluye cada plan. El límite cuenta las consultas de IA por día (zona del bot).
export const PLAN_NAME = { base: 'Base', pro: 'Pro', ultra: 'Ultra' };
export const PLAN_RANK = { base: 0, pro: 1, ultra: 2 };
export const DAILY_AI = { base: 10, pro: 60, ultra: Infinity };

export const planAtLeast = (plan, min) => PLAN_RANK[plan] >= PLAN_RANK[min];
