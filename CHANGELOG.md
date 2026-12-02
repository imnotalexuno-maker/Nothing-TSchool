# Registro de cambios

Todas las versiones notables de Nothing TSchool se documentan aquí.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [versionado semántico](https://semver.org/lang/es/).

## [0.4.15] - 2026-12-01

### Añadido
- `/info`: qué es el bot, novedades, funciones, planes, arquitectura, tecnología y privacidad.
- `/profile` como alias de `/perfil`.

### Cambiado
- `/perfil` muestra tu plan, tus roles, tu nivel, desde cuándo estás, comandos usados, consultas de IA (hoy y en total), stickers creados y tu agenda (pendientes y hechas).
- Nuevo sistema de versiones: esta versión es `0.4.15` (antes `0.2.0`, `0.3.0`, `0.4.0`…).
- Código reorganizado en `src/`: `core` (manejador, permisos, texto), `services` (IA, descargas, stickers, HTTP), `domain` (reglas puras), `store` (datos) y `commands` (un archivo por comando).
- El setup de la API key de IA ya no oculta lo que escribes: la clave se ve en pantalla y no se congela.

### Eliminado
- `/sticker-with-audio`. Se quita del menú, de la documentación y del código.

## [0.4.1] - 2026-12-01

### Cambiado
- `npm run setup:ia` configura Gemini directamente, sin menú. La API key no se muestra mientras la escribes.

## [0.4.0] - 2026-12-01

### Añadido
- `npm run setup:ia` con la API key y el modelo de Gemini. La API key no se muestra mientras la escribes.
- `/sticker-with-audio modo: video`: clip MP4 de 8 s con sonido, en un solo mensaje.

### Cambiado
- Los hosts de IA permitidos incluyen `generativelanguage.googleapis.com`.

## [0.3.0] - 2026-12-01

### Añadido
- `/sticker`: foto o video a sticker. El video se vuelve sticker animado (máx. 8 s). Opciones `nombre:` y `descripción:` (o `Pack | Autor`).
- `/sticker-with-audio` (alias `/sticker-audio`): sticker animado del video y su audio como nota de voz. WhatsApp no permite sonido en los stickers.
- `/menu` rediseñado: plan y nivel arriba, secciones por tema y banner en video.
- `/ping`, ahora listado en el menú.

### Cambiado
- `ffmpeg` vuelve a ser requisito (`pkg install -y git nodejs ffmpeg`).

## [0.2.0] - 2026-12-01

### Añadido
- `/calc` con motor académico: variables, ecuaciones de una incógnita (incluidas cuadráticas y complejas), sistemas de hasta 3 incógnitas, `√`, `π`, `÷`, `•`, `%`, `!`, `°`, `²`, `³`, logaritmos, trigonometría, `C`, `P`, `gcd`, `lcm`, derivadas, integrales, sumatorias y valores con `en`.
- Roles y planes: Base, Pro y Ultra. `/rank add|remove|info admin|pro|ultra`. Ultra prevalece sobre Pro.
- Límites diarios de IA por plan (10, 60 y sin límite) y `/perfil` para verlos.
- Niveles educativos con `/nivel`: primaria, secundaria, bachillerato y universidad. Las respuestas de IA se adaptan.
- `/investigar` como alias de `/investiga`. Si el título exacto no existe, busca en Wikipedia.

### Cambiado
- `/tarea` con fotos y `/quiz`, `/redacta` son de plan Pro.
- Los admins se guardan en `admin` (antes `admins`). La versión anterior se migra sola.
- El anti-spam general permite 8 comandos cada 10 segundos.

## [0.1.0] - 2026-12-01

### Añadido
- `/tarea`: resuelve tareas con texto, fotos o ambos. Las fotos enviadas antes (hasta 3 minutos) se usan con el comando; también funciona en el pie de la foto o citándola.
- `/explica`, `/investiga` (resumen con fuente de Wikipedia), `/quiz` y `/redacta`.
- `/agenda`: pendientes con fecha, marcar como hechas y borrar.
- `/ia` con cualquier API compatible con OpenAI. Límite de 6 consultas por minuto por usuario.
- `/menu`, `/calc`, `/traducir`, `/hora`, `/status`, `/rank`.
- Arranque 24/7 con `watchdog.js`, asistente de vinculación en `npm start` y actualización sin cerrar sesión con `npm run update`.
- Pruebas (`npm test`), revisión de sintaxis (`npm run check`) y CI en GitHub Actions.
