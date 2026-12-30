// Pasa los guiones a JSON para la voz y la imagen. Uso: node exportar.mjs salida.json
import { mkdirSync, writeFileSync } from 'node:fs'; import { dirname, resolve } from 'node:path'; import { GUIONES } from '../scripts/2027-01-lanzamiento.mjs';
const f = resolve(process.argv[2] ?? 'trabajo/guiones.json'); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, JSON.stringify(GUIONES)); console.log(GUIONES.length, 'guiones en', f);
