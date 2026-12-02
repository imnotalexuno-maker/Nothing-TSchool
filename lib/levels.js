// Nivel educativo de cada persona. Cambia el tono y la profundidad de las respuestas de IA.
export const LEVELS = {
  primaria: {
    label: 'Primaria',
    hint: 'Usa palabras muy sencillas y frases cortas. Da ejemplos de la vida diaria y evita notación avanzada.'
  },
  secundaria: {
    label: 'Secundaria',
    hint: 'Explica con claridad, define los términos nuevos y usa ejemplos de la escuela o de la vida diaria.'
  },
  bachillerato: {
    label: 'Bachillerato',
    hint: 'Usa la terminología de preparatoria. Muestra los pasos formales y conecta con la teoría del tema.'
  },
  universidad: {
    label: 'Universidad',
    hint: 'Usa rigor técnico y notación formal. Justifica cada paso, menciona supuestos y casos límite.'
  }
};

export const LEVEL_KEYS = Object.keys(LEVELS);

// Texto para el prompt. Vacío si la persona no eligió nivel.
export function levelPrompt(level) {
  const l = LEVELS[level];
  return l ? `Nivel de la persona: ${l.label}. ${l.hint}` : '';
}
