// Raíz del proyecto. Así ningún módulo depende de qué tan profundo está en src/.
import path from 'path';
import { fileURLToPath } from 'url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
