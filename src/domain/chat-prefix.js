// El prefijo depende del tipo de conversación: privado #, grupo /.
export const prefixForChat = (isGroup) => isGroup ? '/' : '#';
