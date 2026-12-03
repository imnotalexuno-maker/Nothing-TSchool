// Evaluación de calidad de la IA: cada caso dice qué debe o no debe tener la respuesta.
const regla = (patron) => new RegExp(patron, 'imu');

// Devuelve la lista de fallos de una respuesta. Lista vacía = pasa.
export function evaluarRespuesta(caso, respuesta) {
  const texto = String(respuesta || '');
  if (!texto.trim()) return ['respuesta vacía'];
  const fallos = [];
  for (const patron of caso.debe || []) {
    if (!regla(patron).test(texto)) fallos.push(`debe incluir /${patron}/`);
  }
  for (const patron of caso.noDebe || []) {
    if (regla(patron).test(texto)) fallos.push(`no debe incluir /${patron}/`);
  }
  if (caso.maxCaracteres && texto.length > caso.maxCaracteres) {
    fallos.push(`pasa de ${caso.maxCaracteres} caracteres (${texto.length})`);
  }
  return fallos;
}

// Revisa que los casos estén bien formados. Devuelve errores; lista vacía = bien.
export function revisarCasos(casos) {
  if (!Array.isArray(casos) || !casos.length) return ['la lista de casos está vacía'];
  const errores = [];
  const ids = new Set();
  for (const caso of casos) {
    if (!caso.id || ids.has(caso.id)) errores.push(`id repetido o vacío: ${caso.id}`);
    ids.add(caso.id);
    if (!caso.pregunta) errores.push(`${caso.id}: falta la pregunta`);
    if (!(caso.debe?.length || caso.noDebe?.length || caso.maxCaracteres)) errores.push(`${caso.id}: no tiene reglas`);
    for (const patron of [...(caso.debe || []), ...(caso.noDebe || [])]) {
      try { regla(patron); } catch { errores.push(`${caso.id}: regex inválida ${patron}`); }
    }
  }
  return errores;
}
