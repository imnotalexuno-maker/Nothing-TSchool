// Memoria corta de /ia: vive solo en memoria, caduca a los 15 minutos y nunca se escribe en disco.
const TTL_MS = 15 * 60_000;
const MAX_CHATS = 500;
const chats = new Map(); // senderNum -> { at, turns: [{ role, content }] }

export function recall(num) {
  const chat = chats.get(num);
  if (!chat || Date.now() - chat.at > TTL_MS) {
    chats.delete(num);
    return [];
  }
  return chat.turns.map(({ role, content }) => ({ role, content }));
}

// Guarda el intercambio y deja solo los últimos `max` mensajes. Con max = 0 no guarda nada.
export function remember(num, max, userText, assistantText) {
  if (max <= 0) return;
  const turns = [...recall(num), { role: 'user', content: userText }, { role: 'assistant', content: assistantText }];
  if (chats.size >= MAX_CHATS && !chats.has(num)) chats.delete(chats.keys().next().value);
  chats.set(num, { at: Date.now(), turns: turns.slice(-max) });
}

export function forget(num) {
  chats.delete(num);
}
