# Contribuir

1. Crea una rama desde `main`.
2. Para un comando nuevo, agrega un archivo en `commands/` con el formato de `README.md`.
3. Antes de abrir un Pull Request, corre:

```bash
npm run check
npm test
```

4. Describe qué cambia y cómo probarlo en el PR.

Reglas:

- No subas `.env`, `session/`, `data/` ni `logs/`.
- Toda API nueva debe agregarse a la lista de hosts permitidos en `src/services/http.js` y documentarse en `SECURITY.md`.
- No ejecutes texto del usuario en una shell.
