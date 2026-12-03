// Preguntas sobre algo reciente o cambiante: la IA usa búsqueda web para responder con datos actuales.
const RECIENTE = /(?<![\p{L}\p{N}])(hoy|ayer|mañana|ahorita|actual(?:es)?|[uú]ltim[oa]s?|recientes?|noticias?|precios?|cuesta|clima|resultados?|marcador|partido|tabla de posiciones|presidente|presidenta|gobernador|gobernadora|alcalde|alcaldesa|202[5-9]|203\d)(?![\p{L}\p{N}])/iu;

export const necesitaBusqueda = (texto) => RECIENTE.test(String(texto || ''));
