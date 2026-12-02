# Registro de cambios

Todas las versiones notables de Nothing TSchool se documentan aquí.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [versionado semántico](https://semver.org/lang/es/).

## [0.1.0] - 2026-12-01

### Añadido
- `/tarea`: resuelve tareas con texto, fotos o ambos. Las fotos enviadas antes (hasta 3 minutos) se usan con el comando; también funciona en el pie de la foto o citándola.
- `/explica`, `/investiga` (resumen con fuente de Wikipedia), `/quiz` y `/redacta`.
- `/agenda`: pendientes con fecha, marcar como hechas y borrar.
- `/ia` con cualquier API compatible con OpenAI. Límite de 6 consultas por minuto por usuario.
- `/menu`, `/calc`, `/traducir`, `/hora`, `/status`, `/rank`.
- Arranque 24/7 con `watchdog.js`, asistente de vinculación en `npm start` y actualización sin cerrar sesión con `npm run update`.
- Pruebas (`npm test`), revisión de sintaxis (`npm run check`) y CI en GitHub Actions.
