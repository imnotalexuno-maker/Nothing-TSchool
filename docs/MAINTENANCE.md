# Mantenimiento y parches

## Comprobación local

```bash
npm run verify
npm run audit
npm run audit
```

## Flujo de corrección

Mantén cada cambio pequeño y verifica el comportamiento antes de preparar una versión.

1. Reproducir el fallo sin incluir tokens ni datos privados en los registros.
2. Identificar la capa responsable: `commands`, `core`, `domain`, `services` o `store`.
3. Añadir una prueba que reproduzca el fallo.
4. Aplicar el cambio mínimo compatible con Node.js 18+.
5. Ejecutar todas las comprobaciones y revisar el diff.
6. Documentar cambios relevantes en `CHANGELOG.md`.

## Datos locales

- `session/`: credenciales de WhatsApp. Nunca subir a Git.
- `data/`: perfiles, agenda y configuración. Mantener permisos restrictivos y respaldos privados.
- `logs/`: diagnóstico y auditoría. No incluir API keys ni contenido sensible de mensajes.

Antes de una actualización importante, conserva una copia privada de `session/`, `.env` y `data/`. No publiques esos respaldos ni los adjuntes a issues.
