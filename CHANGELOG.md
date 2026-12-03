# Registro de cambios

Todas las versiones notables de Nothing TSchool se documentan aquí.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [versionado semántico](https://semver.org/lang/es/).

## [0.4.76] - 2026-12-03

### Añadido
- Migración de Gemini a la API nativa Interactions (/v1beta/interactions), con historial stateless y store=false.
- Contexto automático de fecha y hora actual en la zona BOT_TZ (por defecto America/Mexico_City).
- /calendario [MM/AAAA]: vista mensual conectada con las entregas pendientes de la agenda personal.
- /noticias <tema> [24h|7d|30d]: consulta titulares recientes de GDELT con enlaces directos y fechas disponibles.
- Configurador con selección de Gemini 4 Hydrogen, Gemini 4 Neon, Gemini 3.8 Flash y Gemini 3.5 Flash-Lite.

### Mejorado
- Modelo predeterminado actualizado a gemini-4-hydrogen; alternativa equilibrada gemini-3.8-flash.
- Se mantiene compatibilidad con proveedores externos que usan chat completions de OpenAI.
- Cliente HTTP con lista de hosts permitidos y soporte GDELT.

### Privacidad y límites
- Las interacciones Gemini se envían con store=false; el historial se mantiene localmente.
- La búsqueda devuelve titulares, dominios y enlaces; no equivale a leer ni verificar el contenido completo de cada artículo.

### Validación
- Añadidas pruebas para el contexto temporal, extracción de respuestas y selección del mes del calendario.

## [0.4.75] - 2026-12-03

### Añadido
- Sistema de memoria conversacional persistente por JID de WhatsApp, independiente para cada chat privado y grupo.
- Registro JSONL local de mensajes de texto y captions con permisos restrictivos; sobrevive reinicios de Termux y no requiere servicios externos ni dependencias nativas.
- Recuperación híbrida ligera: últimos mensajes más coincidencias léxicas de mensajes anteriores, con límite de contexto para no enviar todo el archivo a Gemini.
- /ia memoria on|off|status|clear: activación explícita, estado, pausa del registro y borrado. En grupos, solo admins pueden administrar la memoria compartida.
- La memoria persistente funciona en modo académico y en modo libre (/ia always); se mantiene el historial temporal por plan cuando la memoria persistente está desactivada.

### Seguridad y límites
- La memoria está desactivada por defecto y requiere activación explícita. Al activarla en un grupo, se informa que se registrarán mensajes de texto de sus participantes.
- Los datos se aíslan por JID y se guardan localmente en data/memory/; cada archivo de conversación tiene un límite de 20 MB.
- Las imágenes sin caption, audios y otros medios binarios no se archivan en esta versión.
