// Empaqueta cada vídeo y escribe calendario, textos y fuentes. Uso: node paquete.mjs carpetaTiempos carpetaMp4 carpetaPortadas [--textos]
// Con --textos solo rehace los textos (por ejemplo, después de publicar la web y rellenar "web" en config.json).
import { execFileSync } from 'node:child_process'; import { createHash } from 'node:crypto'; import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { join, resolve } from 'node:path';
import { FUENTES } from '../../../src/contenido/fuentes.ts'; import { MARCA } from '../../../src/marca/marca.ts'; import { GUIONES } from '../scripts/2027-01-lanzamiento.mjs';
const B = resolve(new URL('..', import.meta.url).pathname), [dt, dv, dp] = process.argv.slice(2).filter((x) => !x.startsWith('--')).map((x) => resolve(x)), solo = process.argv.includes('--textos');
const cfg = JSON.parse(readFileSync(join(B, '../../config.json'), 'utf8')), WEB = cfg.web.replace(/\/$/, ''), LOTE = '2027-01-lanzamiento', HORA = '19:30';
export const CAT = { A: 'Windows', B: 'Hardware', C: 'Gaming', D: 'Errores habituales', E: 'Antes de comprar', F: 'Solución de problemas', G: 'Educativo', H: 'La aplicación' };
const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], fecha = (f) => { const d = new Date(f + 'T12:00:00Z'); return [DIA[d.getUTCDay()], f.split('-').reverse().join('/')]; };
const limpio = (di) => di.replace(/\[([^|\]]+)\|[^\]]+\]/g, '$1').replace(/[*^]/g, ''), dicho = (di) => di.replace(/\[[^|\]]+\|([^\]]+)\]/g, '$1').replace(/[*^]/g, '');
const srtT = (t) => { const m = Math.round(t * 1000); return `${String(Math.floor(m / 36e5)).padStart(2, '0')}:${String(Math.floor(m / 6e4) % 60).padStart(2, '0')}:${String(Math.floor(m / 1000) % 60).padStart(2, '0')},${String(m % 1000).padStart(3, '0')}`; };
const csv = (l) => l.map((x) => (/[";\n]/.test(x = String(x ?? '')) ? `"${x.replaceAll('"', '""')}"` : x)).join(';'), w = (f, t) => { mkdirSync(join(f, '..'), { recursive: true }); writeFileSync(f, t.endsWith('\n') ? t : t + '\n'); };
const ETIQ = (g) => [...g.tags, 'informatica', MARCA.nombre.replace(/ /g, '')].map((x) => '#' + x);
const VOZ = 'Voz sintética y gráficos propios.';
const textos = (g) => {
  const app = g.app ? (WEB ? '\n\nEnlace en el perfil.' : '') : WEB ? '\n\nGuía completa en el enlace del perfil.' : '';
  const f = g.fuentes.map((i) => FUENTES[i]).map((x) => `${x.quien}: ${x.titulo}`);
  return { tiktok: `${g.gancho}. ${g.resumen}${app}\n\n${ETIQ(g).join(' ')}`, instagram: `${g.gancho}.\n\n${g.resumen}\n\n${g.comentario}${app}\n\n${VOZ}\n\n${ETIQ(g).join(' ')}`,
    youtubeTitulo: g.titulo, youtube: `${g.gancho}. ${g.resumen}${WEB ? `\n\nGuía paso a paso: ${WEB}/${g.enlace}${g.enlace.includes('#') ? '' : '?utm_source=youtube&utm_medium=short&utm_campaign=' + g.id.toLowerCase()}` : ''}${f.length ? `\n\nFuentes consultadas:\n${f.map((x) => '- ' + x).join('\n')}` : ''}\n\n${VOZ}\n\n${ETIQ(g).join(' ')}` };
};
const filas = [], todo = [], fu = [], tr = [];
for (const g of GUIONES) {
  const D = join(B, 'videos', g.id); mkdirSync(D, { recursive: true }); const t = textos(g), [dia, f] = fecha(g.fecha);
  if (t.youtubeTitulo.length > 100) throw new Error(g.id + ': título de YouTube demasiado largo');
  if (!solo) {
    const T = JSON.parse(readFileSync(join(dt, g.id + '.json'), 'utf8')); copyFileSync(join(dv, g.id + '.mp4'), join(D, 'Final.mp4')); copyFileSync(join(dp, g.id + '.png'), join(D, 'Cover.png')); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', join(dt, g.id + '.wav'), '-compression_level', '8', join(D, 'Voiceover.flac')]);
    w(join(D, 'Subtitles.srt'), T.subs.map((s, i) => `${i + 1}\n${srtT(s.ini)} --> ${srtT(s.fin)}\n${s.p.map((x) => x[0]).join(' ')}\n`).join('\n')); w(join(D, 'Tiempos.json'), JSON.stringify(T)); w(join(D, 'Transcript.txt'), g.escenas.map((e) => limpio(e.di)).join('\n'));
    w(join(D, 'Script.md'), `# ${g.id}. ${g.titulo}\n\nCategoría: ${CAT[g.cat]}. Duración: ${T.dur.toFixed(1).replace('.', ',')} s. Se edita en \`scripts/${LOTE}.mjs\`.\n\n${g.escenas.map((e, i) => `## Escena ${i + 1} (${T.escenas[i].ini.toFixed(1).replace('.', ',')} s)\n\n**En pantalla:** ${e.t}${e.items ? '. ' + e.items.join('; ') : ''}${e.x ? '. ' + e.x : ''}${e.sub ? '. ' + e.sub : ''}\n\n**Voz:** ${dicho(e.di)}\n`).join('\n')}`);
  }
  const T = JSON.parse(readFileSync(join(D, 'Tiempos.json'), 'utf8')), mp4 = readFileSync(join(D, 'Final.mp4')); tr.push(`## ${g.id}. ${g.titulo}\n\n${readFileSync(join(D, 'Transcript.txt'), 'utf8')}`);
  const req = g.app ? 'Antes hay que publicar la web: el vídeo dice que el enlace está en el perfil' : '';
  w(join(D, 'Hashtags.txt'), ETIQ(g).join(' '));
  const desc = `# ${g.id}. ${g.titulo}\n\nPublicar: ${dia} ${f}, ${HORA}.${req ? ` **${req}.**` : ''}\n\n## TikTok\n\n${t.tiktok}\n\n## Instagram Reels\n\n${t.instagram}\n\n(Al publicar, activa la etiqueta de IA de Instagram: la voz es sintética.)\n\n## YouTube Shorts\n\nTítulo: ${t.youtubeTitulo}\n\n${t.youtube}\n\n## Comentario fijado\n\n${g.comentario}\n`; w(join(D, 'Description.md'), desc); todo.push(desc.replace(/^#/gm, '##'));
  const F = [...g.fuentes.map((i) => FUENTES[i]).map((x) => `- ${x.quien}. *${x.titulo}*. <${x.url}>. Consultado el ${x.consultado.split('-').reverse().join('/')}.`), ...(g.precio ? [`- ${g.precio[1]}. *${g.precio[0]}*. <${g.precio[2]}>. Consultado el 29/12/2026.`] : []), ...(g.app ? ['- La propia aplicación, edición gratuita. Las pantallas son capturas reales con el PC de ejemplo.'] : [])].join('\n');
  w(join(D, 'Sources.md'), `# Fuentes de ${g.id}\n\n${F}\n\n## Licencias\n\n- Voz: Piper, voz es_ES-davefx-medium. Conjunto de datos CC0 (dominio público): permite uso comercial.\n- Tipografía: Archivo, licencia SIL OFL 1.1.\n- Dibujos, ventanas esquemáticas y sonidos: hechos para este proyecto. Sin música.\n- Los nombres de productos y marcas son de sus dueños y se usan solo para informar.\n`); fu.push(`## ${g.id}. ${g.titulo}\n\n${F}\n`);
  w(join(D, 'Metadata.json'), JSON.stringify({ id: g.id, titulo: g.titulo, categoria: CAT[g.cat], lote: LOTE, publicar: g.fecha, hora: HORA, estado: 'listo', publicado: { tiktok: null, instagram: null, youtube: null }, requisito: req || null, duracion: +T.dur.toFixed(2), ancho: 1080, alto: 1920, fps: 30, video: 'H.264', audio: 'AAC', bytes: mp4.length, sha256: createHash('sha256').update(mp4).digest('hex'), etiquetas: ETIQ(g), enlace: g.enlace, fuentes: g.fuentes, voz: 'Piper es_ES-davefx-medium (CC0)', etiqueta_ia_instagram: true }, null, 2));
  filas.push([g.id, g.fecha, dia, HORA, CAT[g.cat], g.titulo, T.dur.toFixed(1).replace('.', ','), `videos/${g.id}/Final.mp4`, `videos/${g.id}/Cover.png`, t.tiktok, t.instagram, t.youtubeTitulo, t.youtube, g.comentario, g.enlace, req, 'listo']);
}
const cab = ['id', 'fecha', 'dia', 'hora', 'categoria', 'titulo', 'segundos', 'video', 'portada', 'texto_tiktok', 'texto_instagram', 'titulo_youtube', 'texto_youtube', 'comentario_fijado', 'enlace', 'requisito', 'estado'];
w(join(B, 'calendar', LOTE + '.csv'), '\ufeff' + [cab, ...filas].map(csv).join('\r\n'));
w(join(B, 'calendar', LOTE + '.md'), `# Calendario del 10 de enero al 8 de febrero de 2027\n\nUn vídeo al día, a las ${HORA}. La hora es un punto de partida para probar, no un dato: cámbiala cuando tus estadísticas digan otra cosa.\n\n| Día | Fecha | Vídeo | Título | Categoría | Segundos |\n|---|---|---|---|---|---|\n${filas.map((x) => `| ${x[2]} | ${x[1].split('-').reverse().join('/')} | [${x[0]}](../videos/${x[0]}/) | ${x[5]}${x[15] ? ' (necesita la web publicada)' : ''} | ${x[4]} | ${x[6]} |`).join('\n')}\n`);
w(join(B, 'descriptions', LOTE + '.md'), `# Textos para publicar\n\nCopia y pega. También están en cada carpeta de \`videos/\` y en el CSV del calendario.\n\n${todo.join('\n---\n\n')}`); w(join(B, 'sources', LOTE + '.md'), `# Fuentes por vídeo\n\n${fu.join('\n')}`); w(join(B, 'subtitles', LOTE + '-transcripciones.md'), `# Transcripciones\n\nLos subtítulos sueltos (.srt) están en \`videos/PCA-xxx/Subtitles.srt\`.\n\n${tr.join('\n')}`);
console.log(filas.length, 'paquetes', solo ? '(solo textos)' : '', WEB ? 'con enlaces a ' + WEB : 'sin enlaces: falta "web" en config.json');
