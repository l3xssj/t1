/** Construye todo: app gratuita, producto completo y web. Uso: node herramientas/construir.ts */
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { build } from 'vite';
import { MARCA } from '../src/marca/marca.ts';

const raiz = fileURLToPath(new URL('..', import.meta.url)); const r = (...p: string[]) => join(raiz, ...p);
process.chdir(raiz);
const config = JSON.parse(readFileSync(r('config.json'), 'utf8'));
process.env.VENTA = config.venta.activa ? config.venta.enlace : '';
rmSync(r('dist'), { recursive: true, force: true });
await Promise.all(['gratis', 'completa'].map((mode) => build({ mode, logLevel: 'warn' })));

const csp = (script: string, extra = '') => `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src ${script}; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; ${extra}base-uri 'none'; form-action 'none'">`;
const icono = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M20 4v8M32 4v8M44 4v8M20 52v8M32 52v8M44 52v8M4 20h8M4 32h8M4 44h8M52 20h8M52 32h8M52 44h8" stroke="#0e5a47" stroke-width="4.6" stroke-linecap="round"/><rect x="11" y="11" width="42" height="42" rx="9" fill="#0e5a47"/><circle cx="23.5" cy="23.5" r="6" fill="#d9a21b"/></svg>')}`;

// App gratuita, para la web
mkdirSync(r('dist/web'), { recursive: true });
cpSync(r('dist/.gratis'), r('dist/web/app'), { recursive: true });
let g = readFileSync(r('dist/web/app/index.html'), 'utf8');
g = g.replace('<!--CABECERA-->', `${csp("'self'", "connect-src 'self'; manifest-src 'self'; worker-src 'self'; ")}\n<meta name="robots" content="noindex">\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="icono.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="icono-192.png">\n<meta name="theme-color" content="#0e5a47">`).replaceAll(' crossorigin', '');
writeFileSync(r('dist/web/app/index.html'), g);
writeFileSync(r('dist/web/app/icono.svg'), decodeURIComponent(icono.slice('data:image/svg+xml,'.length)));
writeFileSync(r('dist/web/app/manifest.webmanifest'), JSON.stringify({ name: MARCA.nombre, short_name: MARCA.nombre, description: MARCA.eslogan, lang: 'es', start_url: './', scope: './', display: 'standalone', background_color: '#f1f5f3', theme_color: '#0e5a47', icons: [{ src: 'icono-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icono-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }));
for (const n of [192, 512]) if (existsSync(r(`publico/icono-${n}.png`))) cpSync(r(`publico/icono-${n}.png`), r(`dist/web/app/icono-${n}.png`));
const archivos = ['./', ...readdirSync(r('dist/web/app'), { recursive: true, withFileTypes: true }).filter((f) => f.isFile() && f.name !== 'index.html').map((f) => join(f.parentPath, f.name).slice(r('dist/web/app').length + 1))];
const version = createHash('sha256').update(g + archivos.join()).digest('hex').slice(0, 10);
writeFileSync(r('dist/web/app/sw.js'), `const V='pcap-${version}',A=${JSON.stringify(archivos)};
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(A)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('pcap-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(e.request.mode==='navigate'?fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(k=>k.put('./',c));return r}).catch(()=>caches.match('./')):caches.match(e.request).then(r=>r||fetch(e.request)))});
`);

// Producto completo: un solo archivo que funciona sin conexión
const a = r('dist/.completa/assets'); const js = readFileSync(join(a, readdirSync(a).find((f) => f.endsWith('.js'))!), 'utf8').replace(/<\/script/gi, '<\\/script'); const css = readFileSync(join(a, readdirSync(a).find((f) => f.endsWith('.css'))!), 'utf8');
const hash = createHash('sha256').update(js).digest('base64');
let c = readFileSync(r('dist/.completa/index.html'), 'utf8').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<link rel="stylesheet"[^>]*>/g, '');
c = c.replace('<!--CABECERA-->', () => `${csp(`'sha256-${hash}'`)}\n<link rel="icon" href="${icono}">\n<style>${css}</style>`).replace('</body>', () => `<script>${js}</script></body>`);
mkdirSync(r('dist/producto'), { recursive: true });
writeFileSync(r('dist/producto/Patilla-Uno.html'), c);
cpSync(r('producto'), r('dist/producto'), { recursive: true });
execFileSync('zip', ['-qX9', 'Patilla-Uno.zip', 'Patilla-Uno.html', 'LEEME.txt', 'LICENCIA.txt'], { cwd: r('dist/producto') });
rmSync(r('dist/.gratis'), { recursive: true }); rmSync(r('dist/.completa'), { recursive: true });
if (existsSync(r('sitio/construir.ts'))) await import('../sitio/construir.ts');
console.log('Listo: dist/web (publicar) y dist/producto (vender).');
