// Libros de texto oficiales por nivel, del catálogo de CONALITEG (ciclo 2026-2027).
// Solo guarda el título, el grado y el enlace de cada libro: el bot no descarga ni lee su contenido.
// Fuente: https://libros.conaliteg.gob.mx/primaria.html y /secundaria.html (revisado el 2 de diciembre de 2026).
// Al empezar un ciclo nuevo, revisa esas páginas y actualiza las listas. La clave (P1MLA, S2SAA…) va en el enlace del lector.
export const CICLO = '2026-2027';
export const REVISADO = '2 de diciembre de 2026';

const SITIO = 'https://libros.conaliteg.gob.mx';
const CICLO_LECTOR = '2026'; // valor del parámetro ciclo en el lector
const MULTIGRADO = 'M'; // grados de un libro multigrado (sirve para todos los grados)

const libro = (grados, titulo, clave) => ({ grados, titulo, clave });

// Orden del catálogo oficial. "grados" es el grado (o grados) al que sirve cada libro.
const PRIMARIA = [
  libro(['1', '2'], 'Un libro sin recetas, para la maestra y el maestro. Fase 3', 'P1LPM'),
  libro(['1'], 'Múltiples lenguajes. Primer grado', 'P1MLA'),
  libro(['1'], 'Proyectos de Aula. Primer grado', 'P1PAA'),
  libro(['1'], 'Proyectos Comunitarios. Primer grado', 'P1PCA'),
  libro(['1'], 'Proyectos Escolares. Primer grado', 'P1PEA'),
  libro(['1'], 'Nuestros saberes: Libro para alumnos, maestros y familia. Primer grado', 'P1SDA'),
  libro(['1'], 'Múltiples lenguajes. Trazos y números. Primer grado', 'P1TNA'),
  libro(['1'], 'Múltiples lenguajes. Trazos y palabras. Primer grado', 'P1TPA'),
  libro(['2'], 'Múltiples lenguajes. Segundo grado', 'P2MLA'),
  libro(['2'], 'Proyectos de Aula. Segundo grado', 'P2PAA'),
  libro(['2'], 'Proyectos Comunitarios. Segundo grado', 'P2PCA'),
  libro(['2'], 'Proyectos Escolares. Segundo grado', 'P2PEA'),
  libro(['2'], 'Nuestros saberes: Libro para alumnos, maestros y familia. Segundo grado', 'P2SDA'),
  libro(['2'], 'Múltiples lenguajes. Trazos y números. Segundo grado', 'P2TNA'),
  libro(['2'], 'Múltiples lenguajes. Trazos y palabras. Segundo grado', 'P2TPA'),
  libro(['3', '4'], 'Un libro sin recetas, para la maestra y el maestro. Fase 4', 'P3LPM'),
  libro(['3'], 'Múltiples lenguajes. Tercer grado', 'P3MLA'),
  libro(['3'], 'Proyectos de Aula. Tercer grado', 'P3PAA'),
  libro(['3'], 'Proyectos Comunitarios. Tercer grado', 'P3PCA'),
  libro(['3'], 'Proyectos Escolares. Tercer grado', 'P3PEA'),
  libro(['3'], 'Nuestros saberes: Libro para alumnos, maestros y familia. Tercer grado', 'P3SDA'),
  libro(['4'], 'Múltiples lenguajes. Cuarto grado', 'P4MLA'),
  libro(['4'], 'Proyectos de Aula. Cuarto grado', 'P4PAA'),
  libro(['4'], 'Proyectos Comunitarios. Cuarto grado', 'P4PCA'),
  libro(['4'], 'Proyectos Escolares. Cuarto grado', 'P4PEA'),
  libro(['4'], 'Nuestros saberes: Libro para alumnos, maestros y familia. Cuarto grado', 'P4SDA'),
  libro(['5', '6'], 'Un libro sin recetas, para la maestra y el maestro. Fase 5', 'P5LPM'),
  libro(['5'], 'Múltiples lenguajes. Quinto grado', 'P5MLA'),
  libro(['5'], 'Proyectos de Aula. Quinto grado', 'P5PAA'),
  libro(['5'], 'Proyectos Comunitarios. Quinto grado', 'P5PCA'),
  libro(['5'], 'Proyectos Escolares. Quinto grado', 'P5PEA'),
  libro(['5'], 'Nuestros saberes: Libro para alumnos, maestros y familia. Quinto grado', 'P5SDA'),
  libro(['6'], 'Múltiples lenguajes. Sexto grado', 'P6MLA'),
  libro(['6'], 'Proyectos de Aula. Sexto grado', 'P6PAA'),
  libro(['6'], 'Proyectos Comunitarios. Sexto grado', 'P6PCA'),
  libro(['6'], 'Proyectos Escolares. Sexto grado', 'P6PEA'),
  libro(['6'], 'Nuestros saberes: Libro para alumnos, maestros y familia. Sexto grado', 'P6SDA'),
  libro([MULTIGRADO], 'Cartografía de México y el mundo. Multigrado', 'P0CMA'),
  libro([MULTIGRADO], 'Nuestros saberes: México, grandeza y diversidad. Multigrado', 'P0SHA')
];

const SECUNDARIA = [
  libro(['1', '2', '3'], 'Un libro sin recetas para la maestra y el maestro. Fase 6. Secundaria', 'S0LPM'),
  libro(['1'], 'Colección Ximhai. Ética, naturaleza y sociedades. Primer grado', 'S1ETA'),
  libro([MULTIGRADO], 'Historia del pueblo mexicano. Multigrado', 'S1HPA'),
  libro(['1'], 'Colección Ximhai. De lo humano y lo comunitario. Primer grado', 'S1HUA'),
  libro(['1'], 'Uérakua anapu uantakua. Projects and Readings. First grade. Secondary', 'S1INA'),
  libro(['1'], 'Colección Ximhai. Lenguajes. Primer grado', 'S1LEA'),
  libro(['1'], 'Colección Ximhai. Múltiples lenguajes. Primer grado', 'S1MLA'),
  libro(['1'], 'Colección Ximhai. Nuestro libro de proyectos. Primer grado de secundaria', 'S1NLA'),
  libro(['1'], 'Colección Ximhai. Saberes y pensamiento científico. Primer grado', 'S1SAA'),
  libro(['2'], 'Colección Sk´asolil. Ética, naturaleza y sociedades. Segundo grado', 'S2ETA'),
  libro(['2'], 'Colección Sk´asolil. De lo humano y lo comunitario. Segundo grado', 'S2HUA'),
  libro(['2'], 'Uérakua anapu uantakua. Projects and Readings. Second grade. Secondary', 'S2INA'),
  libro(['2'], 'Colección Sk´asolil. Lenguajes. Segundo grado', 'S2LEA'),
  libro(['2'], 'Colección Sk´asolil. Múltiples lenguajes. Segundo grado', 'S2MLA'),
  libro(['2'], 'Colección Sk´asolil. Nuestro libro de proyectos. Segundo grado', 'S2NLA'),
  libro(['2'], 'Colección Sk´asolil. Saberes y pensamiento científico. Segundo grado', 'S2SAA'),
  libro(['3'], 'Colección Nanahuatzin. Ética, naturaleza y sociedades. Tercer grado', 'S3ETA'),
  libro(['3'], 'Colección Nanahuatzin. De lo humano y lo comunitario. Tercer grado', 'S3HUA'),
  libro(['3'], 'Uérakua anapu uantakua. Projects and Readings. Third grade. Secondary', 'S3INA'),
  libro(['3'], 'Colección Nanahuatzin. Lenguajes. Tercer grado', 'S3LEA'),
  libro(['3'], 'Colección Nanahuatzin. Múltiples lenguajes. Tercer grado', 'S3MLA'),
  libro(['3'], 'Colección Nanahuatzin. Nuestro libro de proyectos. Tercer grado', 'S3NLA'),
  libro(['3'], 'Colección Nanahuatzin. Saberes y pensamiento científico. Tercer grado', 'S3SAA')
];

export const NIVELES_CON_LIBROS = {
  primaria: {
    label: 'Primaria',
    grados: ['1', '2', '3', '4', '5', '6'],
    pagina: `${SITIO}/primaria.html`,
    libros: PRIMARIA
  },
  secundaria: {
    label: 'Secundaria',
    grados: ['1', '2', '3'],
    pagina: `${SITIO}/secundaria.html`,
    libros: SECUNDARIA
  }
};

// Niveles en los que no encontré libros de texto oficiales de gobierno. El bot responde solo con IA.
export const SIN_LIBROS = {
  bachillerato:
    'No encontré libros de texto oficiales de gobierno para bachillerato. Puedo ayudarte con IA, usando el sistema educativo de México como referencia, pero sin el texto de un libro.',
  universidad:
    'No encontré libros de texto oficiales de gobierno para universidad. Puedo ayudarte con IA, pero sin el texto de un libro.'
};

// Enlace al lector oficial del libro (el mismo que abre CONALITEG).
export const readerUrl = (nivel, clave) =>
  `${SITIO}/pdf-reader/reader.html?nivel=${nivel}&ciclo=${CICLO_LECTOR}&clave=${clave}`;

// "1°", "1° y 2°", "1°, 2° y 3°" o "Multigrado".
function etiqueta(grados) {
  if (grados.includes(MULTIGRADO)) return 'Multigrado';
  if (grados.length === 1) return `${grados[0]}°`;
  return `${grados.slice(0, -1).map((g) => `${g}°`).join(', ')} y ${grados.at(-1)}°`;
}

// Libros para un grado: los suyos, los de maestro que lo cubren y los multigrado.
export function librosDeGrado(nivel, grado) {
  return NIVELES_CON_LIBROS[nivel].libros.filter((l) => l.grados.includes(grado) || l.grados.includes(MULTIGRADO));
}

// Texto para WhatsApp. Sin grado: títulos por grado, sin enlaces. Con grado: títulos y enlaces de ese grado.
export function renderLibros(nivel, grado = null, prefix = '/') {
  if (SIN_LIBROS[nivel]) return SIN_LIBROS[nivel];
  const info = NIVELES_CON_LIBROS[nivel];
  if (!info) return '';

  const cabecera = `📚 *Libros oficiales de ${info.label}* · CONALITEG ${CICLO}`;
  const pie = [
    'Solo te doy el enlace: el bot no descarga ni lee los libros.',
    `Catálogo: ${info.pagina} (revisado el ${REVISADO})`
  ];

  if (grado !== null) {
    if (!info.grados.includes(grado)) return `En ${info.label.toLowerCase()} los grados van del 1 al ${info.grados.length}.`;
    const lineas = librosDeGrado(nivel, grado).map((l) => `• ${l.titulo}\n  ${readerUrl(nivel, l.clave)}`);
    return [cabecera, '', `*${grado}° grado* (incluye multigrado)`, ...lineas, '', ...pie].join('\n');
  }

  const lineas = [];
  for (const g of [...info.grados, MULTIGRADO]) {
    // Un libro para varios grados (p. ej. el de maestro) aparece una vez, bajo su primer grado.
    const libros = info.libros.filter((l) => l.grados[0] === g);
    if (!libros.length) continue;
    lineas.push(g === MULTIGRADO ? '*Multigrado*' : `*${g}° grado*`);
    for (const l of libros) lineas.push(`• ${l.titulo}${l.grados.length > 1 ? ` (${etiqueta(l.grados)})` : ''}`);
    lineas.push('');
  }
  return [cabecera, '', ...lineas, `Para el enlace de un grado: ${prefix}libros ${nivel} <grado>`, ...pie].join('\n');
}

// Para la IA: títulos por grado, sin enlaces. La IA conoce los libros, no su contenido. Vacío si el nivel no tiene libros oficiales.
export function catalogoParaIA(nivel) {
  const info = NIVELES_CON_LIBROS[nivel];
  if (!info) return '';
  const grados = info.grados.map((g) => `${g}° grado: ${librosDeGrado(nivel, g).map((l) => l.titulo).join('; ')}.`);
  return `Libros oficiales de CONALITEG para ${info.label.toLowerCase()} (ciclo ${CICLO}), solo títulos, sin contenido. Los multigrado aparecen en cada grado. ${grados.join(' ')}`;
}
