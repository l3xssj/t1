// Guiones para grabar o generar la voz con otra herramienta: un documento para copiar y un .txt por vídeo. Uso: node guiones-voz.mjs
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'; import { GUIONES } from '../scripts/2027-01-lanzamiento.mjs';
const V = new URL('../voiceovers/', import.meta.url).pathname, P = JSON.parse(readFileSync(V + 'pronunciacion.json', 'utf8')), MAX = 500;
// Solo se escriben como suenan las que casi ninguna voz lee bien. Las demás (SSD, PC, RAM, Windows…) van normales.
const RARAS = ['tpm.msc', 'msinfo32', 'dxdiag', 'DxDiag', 'NVMe', 'fTPM', 'PTT', 'TPM', 'XeSS', 'VRAM', 'M.2', 'C:', '3-2-1'];
const suena = (s) => RARAS.reduce((t, r) => t.replace(new RegExp(`(?<![\\w.])${r.replace(/[.:]/g, '\\$&')}(?![\\w])`, 'g'), P[r].replace(/é(?=me\b|$)/g, 'e')), s).replace(/efe pe ese/g, 'FPS');
export const texto = (g, corto = false) => { const t = g.escenas.map((e) => suena(e.di.replace(/\[([^|\]]+)\|([^\]]+)\]/g, (_, a, b) => (corto && /\d/.test(a) && !/[A-Z.]/.test(a) ? a : b)).replace(/[*^]/g, '')).replace(/(^|[.?!] )([a-záéíóúñ])/g, (_, a, b) => a + b.toUpperCase())).join('\n\n'); return !corto && t.length > MAX ? texto(g, true) : t; };
mkdirSync(V + 'guiones-txt', { recursive: true }); const largos = [];
const partes = GUIONES.map((g) => { const t = texto(g); if (t.length > MAX) largos.push(`${g.id} ${t.length}`); writeFileSync(`${V}guiones-txt/${g.id}.txt`, t + '\n'); return `## ${g.id}. ${g.titulo}\n\n\`\`\`text\n${t}\n\`\`\`\n`; });
writeFileSync(V + 'GUIONES.md', `# Guiones para otra voz

Son los 30 textos, tal como se tienen que oír. Copia cada bloque entero en la herramienta de voz que elijas.

## Cómo pasármelos

1. **Un audio por vídeo**, con su número como nombre: \`PCA-001.mp3\`, \`PCA-002.mp3\`… Vale MP3 o WAV.
2. **La misma voz en todos**, sin música ni efectos.
3. **Prueba primero con uno**, el PCA-001, y mándamelo. Si te convence en el vídeo, haces los demás.
4. No cambies el texto. Si una frase no te gusta, dímelo y la cambio también en los subtítulos.
5. Que cada audio dure entre 20 y 40 segundos.
${largos.length ? `6. Si la herramienta no te deja pasar de 500 caracteres, ${largos.map((x) => x.split(' ')[0]).join(', ').replace(/, ([^,]*)$/, ' y $1')} se quedan un poco largos: haz dos audios y llámalos, por ejemplo, \`${largos[0].split(' ')[0]}a\` y \`${largos[0].split(' ')[0]}b\`.` : ''}

Algunas siglas están escritas como suenan («te pe eme»), para que la voz no se trabe. En los subtítulos salen bien escritas.

## Antes de elegir la voz

Tiene que permitir **uso comercial**, porque los vídeos llevan a un negocio. Comprobado el 30 de diciembre de 2026:

| Herramienta | ¿Gratis para uso comercial? | Límite gratis |
|---|---|---|
| [TTSMaker](https://ttsmaker.com/terms-of-service) | Sí | 500 caracteres por audio y 20.000 por semana. Los 30 suman unos 14.000 |
| [ElevenLabs](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform) | **No.** Hace falta un plan de pago | Vale para probar cómo suena, no para publicar |

No uses una voz copiada de una persona real ni de alguien famoso. También puedes grabarte tú o alguien que te dé permiso.

${partes.join('\n')}`);
console.log(GUIONES.length, 'guiones,', GUIONES.reduce((a, g) => a + texto(g).length, 0), 'caracteres.', largos.length ? 'Pasan de 500: ' + largos : 'Ninguno pasa de 500.');
