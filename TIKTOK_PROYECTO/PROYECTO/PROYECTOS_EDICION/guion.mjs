// Pasa el montaje (palabras del audio) a segundos exactos y prepara los subtítulos.
import { readFileSync } from 'node:fs';
import { VIDEOS } from './videos.mjs';
const limpia = (s) => s.toLowerCase().normalize('NFC').replace(/[¿?¡!.,;:«»"()…]/g, '').replace(/\s+/g, ' ').trim();
const FLOJAS = new Set('a al ante con de del desde en entre hasta para por según sin sobre y e o u ni que si el la los las lo un una unos unas tu tus su sus mi se te le les me nos es no más muy tan casi cada como cuando porque pero está este esta ese esa cuál qué ciento'.split(' '));
const corta = (w) => /[.?!:]$/.test(w) ? 3 : /[,;]$/.test(w) ? 2 : 0;
/* Reparte las palabras en grupos cortos que se lean de un vistazo y no partan la frase por mal sitio */
export function grupos(pal, { max = 26, ideal = 16, tope = 4 } = {}) {
  const n = pal.length, C = Array(n + 1).fill(1e9), D = Array(n + 1).fill(0); C[0] = 0;
  for (let i = 1; i <= n; i++) for (let k = 1; k <= Math.min(tope, i); k++) {
    const g = pal.slice(i - k, i), t = g.map((p) => p.w).join(' '), u = g.at(-1).w; if (k > 1 && t.length > max) break;
    let c = ((t.length - ideal) / 7) ** 2 + 1.2; if (k === 1 && t.length < 7) c += 5; if (g.slice(0, -1).some((p) => corta(p.w) === 3)) c += 60; if (g.slice(0, -1).some((p) => corta(p.w) === 2)) c += 7;
    if (i < n) { c -= corta(u) * 1.3; if (!corta(u) && FLOJAS.has(limpia(u))) c += 9; if (/^\d/.test(pal[i].w) === false && /\d$/.test(u) && /^(gigas|megas|pines|Hz|%|veces|minutos|segundos|grados|FPS)/i.test(pal[i].w)) c += 9; if (/^\d+$/.test(u) && limpia(pal[i].w) === 'de') c += 12; const pausa = pal[i].ini - g.at(-1).fin; if (pausa > .22) c -= 1.6; if (g.some((p, j) => j && p.ini - g[j - 1].fin > .3)) c += 5; }
    if (C[i - k] + c < C[i]) { C[i] = C[i - k] + c; D[i] = k; }
  }
  const s = []; for (let i = n; i > 0; i -= D[i]) s.unshift(pal.slice(i - D[i], i)); return s;
}
/* «12 de octubre de 2027» llega como una sola pieza de audio: se reparte según lo que se tarda en decir cada parte */
const DICHO = { 550: 18, 2000: 6, 2027: 20, 2025: 19, 12: 4, 16: 9, 80: 7, '%': 9, 144: 22, 200: 10, 120: 12, 20: 6 };
const separa = (pal) => pal.flatMap((p) => { const q = p.w.split(' '); if (q.length === 1) return [p]; const L = q.map((x) => DICHO[limpia(x)] ?? limpia(x).length), S = L.reduce((a, b) => a + b, 0); let t = p.ini; return q.map((w, i) => { const a = t; t += (p.fin - p.ini) * L[i] / S; return { ...p, w, ini: r3(a), fin: r3(t) }; }); });
const r3 = (x) => Math.round(x * 1000) / 1000;
export function prepara(id, dirVoz) {
  const v = VIDEOS.find((x) => x.id === id), T = JSON.parse(readFileSync(`${dirVoz}/${id}.json`, 'utf8')), G = JSON.parse(readFileSync(new URL('./textos.json', import.meta.url), 'utf8')).find((x) => x.id === id), W = separa(T.pal), N = W.map((p) => limpia(p.w));
  const busca = (frase, desde, quien) => { const q = limpia(frase) + ' '; for (let i = desde; i < N.length; i++) if ((N.slice(i, i + 8).join(' ') + ' ').startsWith(q)) return i; throw new Error(`${id}: «${frase}» (${quien}) no está en el audio a partir de «${W[desde]?.w}»`); };
  let d = 0; const pl = v.planos.map((p, i) => { const a = i ? busca(p.en, d + 1, 'plano ' + i) : 0; d = a; return { ...p, a }; });
  pl.forEach((p, i) => { p.b = pl[i + 1]?.a ?? W.length; p.ini = i ? r3(Math.max(W[p.a - 1].fin - .02, W[p.a].ini - .17)) : 0; });
  const SUBS = [], planos = pl.map((p, i) => {
    let j = p.a; const m = (p.m ?? []).map((f, k) => { const x = busca(f, k ? j : p.a, `marca ${k + 1} del plano ${i}`); if (x >= p.b) throw new Error(`${id}: «${f}» cae fuera del plano ${i}`); j = x; return r3(W[x].ini); });
    const fin = r3(pl[i + 1]?.ini ?? T.dur), mias = W.slice(p.a, p.b).map((x) => ({ w: x.w, en: x.en, ini: x.ini, fin: x.fin, fr: x.fr }));
    const capas = p.capas.map((c) => { if (c.tipo !== 'letra') return c; let F = []; for (const x of mias) (F.at(-1)?.[0].fr === x.fr ? F.at(-1).push(x) : F.push([x])); F = F.flatMap((f) => f.length > 11 ? parte(f) : [f]); return { ...c, frases: F.map((pal) => ({ pal })) }; });
    if (!p.capas.some((c) => c.tipo === 'letra')) for (const g of grupos(mias)) SUBS.push({ ini: r3(g[0].ini - .05), ult: g.at(-1).fin, tope: fin, p: g });
    return { ini: p.ini, fin, m, capas, ...(p.tr && { tr: p.tr }), ...(p.clase && { clase: p.clase }) };
  });
  SUBS.forEach((g, i) => { g.fin = r3(Math.min(SUBS[i + 1]?.ini ?? 1e9, g.ult + .45, g.tope + .04)); delete g.ult; delete g.tope; });
  T.pal = W; return { VIDEO: { id, cat: G.cat, titulo: G.titulo, pt: v.pt, planos }, SUBS, T };
}
function parte(f) { let m = 0, b = 1e9; for (let i = 3; i < f.length - 2; i++) { const c = Math.abs(i - f.length / 2) - corta(f[i - 1].w) * 2 + (FLOJAS.has(limpia(f[i - 1].w)) ? 4 : 0); if (c < b) { b = c; m = i; } } return [f.slice(0, m), f.slice(m)]; }
/* Subtítulos en archivo aparte (SRT), con líneas algo más largas que en pantalla */
export function srt(pal) { const h = (s) => { const x = Math.round(s * 1000), z = (n, k = 2) => String(n).padStart(k, '0'); return `${z(Math.floor(x / 3600000))}:${z(Math.floor(x / 60000) % 60)}:${z(Math.floor(x / 1000) % 60)},${z(x % 1000, 3)}`; }; const g = grupos(pal, { max: 40, ideal: 30, tope: 9 }); return g.map((x, i) => { const a = Math.max(0, x[0].ini - .05), b = Math.min(g[i + 1]?.[0].ini - .06 || 1e9, x.at(-1).fin + .4); return `${i + 1}\n${h(a)} --> ${h(b)}\n${x.map((p) => p.w).join(' ')}\n`; }).join('\n'); }
