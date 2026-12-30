// Capturas reales de la aplicación para PCA-029 y PCA-030 (glosario, ficha e importar). Uso, tras construir pc-a-punto: node capturas.mjs
import { createRequire } from 'node:module'; import { createServer } from 'node:http'; import { readFileSync, existsSync } from 'node:fs'; import { extname, join } from 'node:path';
const aqui = new URL('.', import.meta.url).pathname, D = join(aqui, '../RECURSOS/capturas/'), W = join(aqui, '../../../pc-a-punto/dist/web'); const { chromium } = createRequire(import.meta.url)('playwright');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const s = createServer((q, r) => { let f = join(W, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; if (!existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[extname(f)] ?? 'text/plain' }); r.end(readFileSync(f)); }).listen(0); const U = `http://127.0.0.1:${s.address().port}/app/`;
const b = await chromium.launch(), ir = (p, r) => p.evaluate((x) => { location.hash = '#/' + x; }, r).then(() => p.waitForTimeout(200));
const toma = async (n, alto, pasos) => {
  const c = await b.newContext({ viewport: { width: 412, height: 700 }, deviceScaleFactor: 2, serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(5000);
  await p.goto(U); await p.getByRole('button', { name: 'Ver un ejemplo' }).click(); await pasos(p); await p.addStyleTag({ content: '.avisador,.nav-movil{display:none!important}' });
  await p.evaluate(() => { document.activeElement?.blur(); scrollTo({ top: 0, behavior: 'instant' }); }); await p.waitForTimeout(700); const h = await p.evaluate(() => document.documentElement.scrollHeight);
  await p.screenshot({ path: D + n + '.png', fullPage: true, clip: { x: 0, y: 0, width: 412, height: Math.min(h, alto) } }); console.log(n, h); await c.close();
};
await Promise.all([
  toma('glosario', 1700, (p) => ir(p, 'glosario')),
  toma('ficha', 1700, async (p) => { await p.locator('a,button').filter({ hasText: 'Procesador' }).first().click(); await p.waitForTimeout(300); }),
  toma('importar', 1500, (p) => p.getByRole('button', { name: /archivo|importar|DxDiag/i }).first().click()),
]); await b.close(); s.close();
