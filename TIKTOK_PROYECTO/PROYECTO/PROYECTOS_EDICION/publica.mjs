// Escribe los textos de publicación, los subtítulos sueltos y las fichas. Uso: node publica.mjs --voz carpeta
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'; import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
import { PUB, NOTAS } from './publicacion.mjs'; import { prepara, srt } from './guion.mjs';
const AQUI = dirname(fileURLToPath(import.meta.url)), RAIZ = join(AQUI, '..', '..'), k = process.argv.indexOf('--voz'), VOZ = k > 0 ? process.argv[k + 1] : join(AQUI, '../RECURSOS/voz');
const TX = Object.fromEntries(JSON.parse(readFileSync(join(AQUI, 'textos.json'))).map((x) => [x.id, x]));
const L = Object.entries(PUB).sort((a, b) => a[1].o - b[1].o).map(([id, p]) => ({ id, ...p, n: String(p.o).padStart(2, '0'), f: `VIDEO_${String(p.o).padStart(2, '0')}_${p.s}`, ...prepara(id, VOZ) }));
const P = join(RAIZ, 'PUBLICACION'), Z = join(RAIZ, 'PROYECTO/SUBTITULOS'); mkdirSync(P, { recursive: true }); mkdirSync(Z, { recursive: true });
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], dia = (n) => { const d = new Date(Date.UTC(2027, 0, 10 + n - 1)); return `${DIAS[d.getUTCDay()]} ${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/2027`; };
const llano = (t) => t.replaceAll('*', ''), dur = (v) => `${Math.round(v.T.dur)} s`;
// La frase de apertura es la primera del audio, tal cual.
const abre = (id) => { const f = TX[id].texto.match(/[^.?!…]+(?:\.\d[^.?!…]*)*[.?!…]+(?=\s|$)/g).map((x) => x.trim()); return f[0].length < 30 ? f[0] + ' ' + f[1] : f[0]; };
const cab = (t) => `${t}\n${'='.repeat(t.length)}\n\n`;
for (const v of L) writeFileSync(join(Z, `${v.f}.srt`), srt(v.T.pal));
writeFileSync(join(P, 'DESCRIPCIONES.txt'), cab('DESCRIPCIONES PARA TIKTOK') + 'Copia y pega el texto entero de cada vídeo. Las etiquetas ya van al final (TikTok admite cinco).\nLos vídeos están numerados en el orden recomendado para publicar.\n\n' + L.map((v) => `VÍDEO ${v.n} · ${v.f}.mp4\nPortada: ${llano(v.t)}\n\n${v.d}\n\n${v.h}\n`).join('\n' + '-'.repeat(60) + '\n\n'));
writeFileSync(join(P, 'HASHTAGS.txt'), cab('ETIQUETAS DE CADA VÍDEO') + L.map((v) => `VÍDEO ${v.n} · ${llano(v.t)}\n${v.h}\n`).join('\n'));
writeFileSync(join(P, 'TRANSCRIPCIONES.txt'), cab('TRANSCRIPCIÓN COMPLETA') + 'Es exactamente lo que dice cada audio.\n\n' + L.map((v) => `VÍDEO ${v.n} · ${TX[v.id].titulo}\nAudio original: ${v.id}.mp3\n\n${TX[v.id].texto}\n`).join('\n' + '-'.repeat(60) + '\n\n'));
const c = (x) => `"${String(x).replaceAll('"', '""')}"`;
writeFileSync(join(P, 'CALENDARIO.csv'), '\ufeff' + ['orden;fecha propuesta;hora;archivo;portada;título de portada;frase de apertura;duración;audio original', ...L.map((v) => [v.n, dia(v.o), '19:30', `${v.f}.mp4`, `${v.f}.jpg`, llano(v.t), abre(v.id), dur(v), `${v.id}.mp3`].map(c).join(';'))].join('\r\n') + '\r\n');
writeFileSync(join(P, 'FICHAS.md'), '# Ficha de cada vídeo\n\nOrden recomendado, frase de apertura (la primera del audio, sin cambiarla), duración y qué se ha hecho. Las fechas son una propuesta: un vídeo al día a las 19:30 desde el domingo 10 de enero de 2027.\n\n' + L.map((v) => `## ${v.n}. ${llano(v.t)}\n\n- **Vídeo:** \`EXPORTACIONES/${v.f}.mp4\` (${dur(v)})\n- **Portada:** \`PORTADAS/${v.f}.jpg\`\n- **Audio original:** \`${v.id}.mp3\`\n- **Fecha propuesta:** ${dia(v.o)}\n- **Frase de apertura:** ${abre(v.id)}\n- **Qué se ha hecho:** ${NOTAS[v.id]}\n`).join('\n'));
writeFileSync(join(AQUI, 'nombres.json'), JSON.stringify(Object.fromEntries(L.map((v) => [v.id, v.f])), null, 1));
console.log(L.length, 'vídeos,', Math.round(L.reduce((s, v) => s + v.T.dur, 0)), 's en total');
