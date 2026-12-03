# Arquitectura de Nothing TSchool

Nothing TSchool usa módulos ES de Node.js y separa el manejo de WhatsApp, las reglas del dominio, los servicios externos y la persistencia local.

| Ruta | Responsabilidad |
| --- | --- |
| `src/commands/` | Adaptadores de comandos y coordinación de acciones. |
| `src/core/` | Enrutamiento de mensajes, seguridad y utilidades compartidas. |
| `src/domain/` | Reglas independientes de WhatsApp: planes, fechas, unidades y cálculos. |
| `src/diagnostics/` | Diagnóstico local sin exponer secretos. |
| `src/services/` | Integraciones de IA, HTTP, medios, stickers, recordatorios y auditoría. |
| `src/store/` | Perfiles, roles, agenda y configuración local. |
| `src/utils/` | Primitivas reutilizables de bajo nivel. |
| `test/` | Pruebas automatizadas con `node:test`. |

## Flujo de un mensaje

1. Baileys recibe el evento en `index.js`.
2. `src/core/handler.js` normaliza el mensaje y aplica límites y permisos.
3. El módulo de `src/commands/` ejecuta la acción.
4. Las reglas viven en `domain/`; las llamadas externas, en `services/`.
5. Los datos persistentes se guardan en `store/`.

## Prefijos y enrutamiento

- Los chats privados usan `#`; los grupos usan `/`.
- `src/domain/chat-prefix.js` define la política de prefijos y `src/core/handler.js` la aplica antes de resolver comandos.
- `src/domain/ia-modo.js` valida los modos automáticos; `true but private` solo se admite en conversaciones privadas.
- El estado de IA automática y la memoria persistente se guardan por JID, separados por conversación.
- El modo automático no se activa por defecto. En grupos, los cambios siguen restringidos al dueño o a administradores.

## Convenciones

- No guardar API keys, sesiones ni datos personales en Git.
- No duplicar reglas de planes: usar `src/domain/plans.js`.
- Mantener las funciones de dominio independientes de Baileys.
- Añadir pruebas para correcciones reproducibles.
- Los módulos nuevos deben tener consumidores reales; evitar carpetas vacías decorativas.
- Ejecutar `npm run check`, `npm test` y `npm run audit` antes de fusionar.
