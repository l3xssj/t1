// Vigila los vídeos cortos: guiones, fechas, enlaces, límites de cada red y carpetas completas.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { createHash } from 'node:crypto'; import { existsSync, readFileSync, statSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
// @ts-expect-error los guiones son JavaScript sencillo, para que se puedan editar sin saber programar
import { GUIONES } from '../marketing/short-form/scripts/2027-01-lanzamiento.mjs';
import { FUENTES } from '../src/contenido/fuentes.ts'; import { ARTICULOS } from '../src/contenido/articulos.ts'; import { GUIAS } from '../src/contenido/guias.ts'; import { DIAGNOSTICOS } from '../src/contenido/diagnosticos.ts'; import { GLOSARIO } from '../src/contenido/glosario.ts';
type G = { id: string; fecha: string; cat: string; titulo: string; resumen: string; gancho: string; comentario: string; tags: string[]; fuentes: string[]; enlace: string; app?: number; escenas: { tipo: string; t: string; di: string; cursor?: [number, string][]; foco?: Record<string, string>; items?: string[] }[] };
const gs = GUIONES as unknown as G[], V = fileURLToPath(new URL('../marketing/short-form/videos/', import.meta.url));

test('hay 30 vídeos, uno al día desde el 10 de enero de 2027', () => {
  assert.equal(gs.length, 30);
  gs.forEach((g, i) => { assert.equal(g.id, `PCA-${String(i + 1).padStart(3, '0')}`); assert.equal(g.fecha, new Date(Date.UTC(2027, 0, 10 + i)).toISOString().slice(0, 10)); });
  assert.equal(new Set(gs.map((g) => g.titulo)).size, 30);
});
test('cada dato técnico tiene fuente y cada enlace lleva a una página que existe', () => {
  const paginas = new Set(['app/', 'app/#/mejorar', ...ARTICULOS.map((a) => `guias/${a.id}.html`), ...GUIAS.map((g) => `guias/${g.id}.html`), ...DIAGNOSTICOS.map((d) => `problemas/${d.id}.html`), ...GLOSARIO.map((t) => `glosario.html#${t.id}`)]);
  for (const g of gs) { assert.ok(g.app || g.fuentes.length, g.id + ' sin fuentes'); for (const f of g.fuentes) assert.ok(f in FUENTES, `${g.id}: ${f}`); assert.ok(paginas.has(g.enlace), `${g.id}: ${g.enlace}`); }
});
test('las marcas del guion cuadran con lo que se mueve en pantalla', () => {
  for (const g of gs) for (const [i, e] of g.escenas.entries()) { const n = (e.di.match(/\^/g) ?? []).length, usa = Math.max(0, ...(e.cursor ?? []).map((c) => c[0]), ...Object.keys(e.foco ?? {}).map(Number), e.items?.length ?? 0); assert.ok(usa <= n, `${g.id} escena ${i + 1}: usa la marca ${usa} y hay ${n}`); assert.equal((e.di.match(/\*/g) ?? []).length % 2, 0, `${g.id} escena ${i + 1}: asterisco suelto`); }
});
test('los comentarios no prometen consultas personales', () => { for (const g of gs) assert.doesNotMatch(g.comentario + g.resumen, /te digo|te ayudo|te leo|lo leo todo/i, g.id); });
test('cada carpeta está completa, con textos dentro de los límites de cada red', { skip: !existsSync(V + 'PCA-001/Final.mp4') && 'vídeos sin generar' }, () => {
  for (const g of gs) {
    const D = V + g.id + '/'; for (const f of ['Script.md', 'Voiceover.flac', 'Subtitles.srt', 'Transcript.txt', 'Final.mp4', 'Cover.png', 'Description.md', 'Hashtags.txt', 'Sources.md', 'Metadata.json']) assert.ok(existsSync(D + f) && statSync(D + f).size > 20, D + f);
    const m = JSON.parse(readFileSync(D + 'Metadata.json', 'utf8')); assert.equal(m.publicar, g.fecha); assert.equal(m.titulo, g.titulo); assert.ok(m.duracion >= 20 && m.duracion <= 45, `${g.id}: ${m.duracion} s`); assert.equal(m.sha256, createHash('sha256').update(readFileSync(D + 'Final.mp4')).digest('hex'), g.id + ': el vídeo no es el de la ficha');
    const d = readFileSync(D + 'Description.md', 'utf8'); for (const p of d.split(/^## /m).slice(1)) assert.ok(p.length < 2200, `${g.id}: texto largo`); assert.ok(g.titulo.length <= 100); assert.ok(m.etiquetas.length <= 5, g.id + ': demasiadas etiquetas'); assert.doesNotMatch(d, /undefined|null|\bTODO\b/);
    const dicho = readFileSync(D + 'Transcript.txt', 'utf8').replace(/\s+/g, ' ').trim(), sub = readFileSync(D + 'Subtitles.srt', 'utf8').split('\n\n').map((b) => b.split('\n').slice(2).join(' ')).join(' ').replace(/\s+/g, ' ').trim(); assert.equal(sub, dicho, g.id + ': los subtítulos no dicen lo mismo que el guion');
  }
});
