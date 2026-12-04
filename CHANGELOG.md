## [0.5.2] - 2026-12-03

### Compatibilidad
- La sesión de TSchool se resuelve desde la raíz absoluta de su propio repositorio.
- TSchool mantiene sus credenciales separadas de Nothing; nunca comparte ni reutiliza su carpeta de sesión.
- El procesamiento de mensajes queda limitado a grupos. Nothing conserva los chats privados.
- Se alinea la dependencia de Baileys con Nothing en la rama 6.x (`^6.7.24`).

### Seguridad
- Un error 401 de TSchool ya no recomienda borrar datos sin distinguir la sesión del otro producto.
- No se eliminan sesiones automáticamente.

### Validación
- La conexión simultánea real debe probarse desde Termux con ambos procesos activos.

## [0.5.1] - 2026-12-03

### Corregido
- Reintento automático con Gemini 3.8 Flash cuando Gemini 4 Hydrogen devuelve errores temporales HTTP 500, 502, 503 o 504.
- No se reintenta ante errores de API key, permisos, modelo inexistente o cuota.
- Diagnóstico local de proveedor con estado HTTP y modelo, sin registrar API keys ni contenido de mensajes.
- Añadida prueba unitaria de la política de fallback.

# Registro de cambios

Todas las versiones notables de Nothing TSchool se documentan aquí.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [versionado semántico](https://semver.org/lang/es/).

## [0.5.0] - 2026-12-03

### Añadido
- Prefijo contextual: `#` en chats privados y `/` en grupos.
- `#ia always true but private`: activa respuestas automáticas a mensajes normales exclusivamente en ese chat privado.
- `#ia always false` y `#ia always status`: desactiva y consulta el modo automático.
- Menú adaptativo: los comandos se muestran con el prefijo correcto según el tipo de conversación.
- Pruebas unitarias para prefijos y validación del modo automático.

### Seguridad y compatibilidad
- Los comandos privados y grupales quedan separados por prefijo para reducir ejecuciones accidentales en el contexto equivocado.
- Los grupos conservan el prefijo `/`, el control administrativo y el modo de respuesta por palabra.
- La memoria sigue siendo opcional, local y separada por chat; no se activa automáticamente.

### IA y actualidad
- Se conserva Gemini Interactions con contexto dinámico de fecha/hora, búsqueda web integrada cuando la consulta requiere actualidad, y el comando independiente `/noticias`.
- Modelo predeterminado `gemini-4-hydrogen`; se mantiene seleccionable desde `npm run setup:ia`.

### Rendimiento
- Se mantiene el control de frecuencia, cuotas por plan, límites de contexto y almacenamiento local acotado.

## [0.4.76] - 2026-12-03

### Añadido
- Migración de Gemini a la API nativa Interactions (/v1beta/interactions), con historial stateless y store=false.
- Contexto automático de fecha y hora actual en la zona BOT_TZ (por defecto America/Mexico_City).
- /calendario [MM/AAAA]: vista mensual conectada con las entregas pendientes de la agenda personal.
- /noticias <tema> [24h|7d|30d]: consulta titulares recientes de GDELT con enlaces directos y fechas disponibles.
- Configurador con selección de Gemini 4 Hydrogen, Gemini 4 Neon, Gemini 4 Carbon, Gemini 3.8 Flash y Gemini 3.5 Flash-Lite; distingue modelos que requieren facturación.

### Mejorado
- Modelo predeterminado actualizado a gemini-4-hydrogen; alternativa equilibrada gemini-3.8-flash.
- Se mantiene compatibilidad con proveedores externos que usan chat completions de OpenAI.
- Cliente HTTP con lista de hosts permitidos y soporte GDELT.

### Privacidad y límites
- Las interacciones Gemini se envían con store=false; el historial se mantiene localmente.
- La búsqueda devuelve titulares, dominios y enlaces; no equivale a leer ni verificar el contenido completo de cada artículo.
