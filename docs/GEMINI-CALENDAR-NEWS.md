# Gemini, calendario y actualidad

## Gemini API

Nothing TSchool utiliza la API nativa Interactions de Gemini:
- Endpoint: POST /v1beta/interactions.
- Autenticación mediante x-goog-api-key.
- Historial administrado localmente y enviado con store: false.
- Instrucciones de sistema y parámetros de generación en los campos nativos.
- Imágenes enviadas como contenido multimodal nativo.
- Los proveedores personalizados conservan compatibilidad con chat completions de OpenAI.

Modelo predeterminado: gemini-4-hydrogen. Alternativas configurables: gemini-4-neon y gemini-4-carbon (requieren facturación), gemini-3.8-flash y gemini-3.5-flash-lite (sin facturación). La disponibilidad y las cuotas dependen de Google AI Studio y de la cuenta.

Reconfigura con:

    npm run setup:ia

## Contexto temporal

Cada petición incluye fecha y hora calculadas al momento de la consulta usando BOT_TZ. Por defecto es America/Mexico_City. Se puede cambiar en .env:

    BOT_TZ=America/Mexico_City

## Calendario

/calendario muestra el mes actual. /calendario 12/2026 muestra diciembre de 2026. Las fechas se obtienen de las tareas pendientes de la agenda personal.

## Noticias

/noticias inteligencia artificial 7d busca titulares publicados en el periodo solicitado mediante GDELT DOC 2.0. La salida incluye título, dominio, fecha disponible y URL directa. GDELT indexa cobertura internacional; no garantiza que todos los medios o artículos estén incluidos. El comando no descarga ni verifica el texto completo de los artículos.

Fuente de datos: https://www.gdeltproject.org/
