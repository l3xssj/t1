/* Makes everything the buyer gets and every image the shop needs, from the real program.
   Run: npm run release. Needs Playwright, LibreOffice, pdftoppm and zip. */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, existsSync, readdirSync, utimesSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checklist } from './checklist.mjs';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(join(execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim(), 'playwright')); }
const root = new URL('..', import.meta.url).pathname, C = JSON.parse(readFileSync(root + 'config.json', 'utf8')), run = (c, a, o) => execFileSync(c, a, { stdio: 'ignore', ...o });
const m = { exports: {} }; new Function('module', 'self', readFileSync(root + 'app/src/library.js', 'utf8'))(m, undefined);
const paid = root + 'dist/paid/', name = `Roofyear ${C.version}`, box = paid + name + '/', img = root + 'marketing/images/', tmp = join(tmpdir(), 'roofyear-assets'); rmSync(tmp, { recursive: true, force: true }); rmSync(box, { recursive: true, force: true });
for (const d of [box + 'Example', img, tmp, root + 'site/files', root + 'site/img']) mkdirSync(d, { recursive: true });
const browser = await pw.chromium.launch();

/* PDFs. The pages sit in product/ while printing so that they find the font. */
const page = await browser.newPage();
async function pdf(html, to) { const f = root + 'product/.print.html'; writeFileSync(f, html); await page.goto('file://' + f); await page.evaluate(() => document.fonts.ready); await page.pdf({ path: to, preferCSSPageSize: true, printBackground: true, tagged: true }); rmSync(f); }
await pdf(readFileSync(root + 'product/quick-start.html', 'utf8').replaceAll('{{SITE}}', C.siteUrl).replaceAll('{{VERSION}}', C.version), box + 'Quick start.pdf');
await pdf(checklist(m.exports, C.siteUrl), box + 'Walk-around checklist.pdf'); copyFileSync(box + 'Walk-around checklist.pdf', root + 'site/files/roofyear-walk-around-checklist.pdf');

/* The example, saved by the program itself */
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2, acceptDownloads: true, colorScheme: 'light' }), app = await ctx.newPage(), tab = i => app.locator('.tabs button').nth(i).click();
await app.goto('file://' + paid + 'Roofyear.html#example');
const save = async (sel, to) => { const [d] = await Promise.all([app.waitForEvent('download'), app.locator(sel).click()]); await d.saveAs(to); };
await save('[data-a=save]', box + 'Example/Juniper Court.roofyear.json'); await tab(3); await save('[data-a=xlsx]', box + 'Example/Juniper Court.xlsx');
copyFileSync(paid + 'Roofyear.html', box + 'Roofyear.html'); copyFileSync(root + 'product/License.txt', box + 'License.txt'); copyFileSync(root + 'site/OVERPASS-LICENSE.txt', box + 'Font license.txt');
for (const f of ['Roofyear.html', 'License.txt', 'Font license.txt', 'Quick start.pdf', 'Walk-around checklist.pdf', 'Example/Juniper Court.roofyear.json', 'Example/Juniper Court.xlsx']) if (!existsSync(box + f)) throw Error('Falta ' + f);
const zip = `Roofyear-${C.version}.zip`; rmSync(paid + zip, { force: true }); run('zip', ['-r', '-X', '-q', zip, name], { cwd: paid });

/* Real screenshots */
await app.addStyleTag({ content: '.toast{display:none!important}' });
const shot = (f, o = {}) => app.screenshot({ path: img + f, ...o });
await tab(1); await shot('2-components.png'); await tab(2); await shot('3-funding-plan.png'); await app.locator('h2', { hasText: 'What could go wrong' }).evaluate(e => scrollTo(0, e.getBoundingClientRect().top + scrollY - 260)); await shot('4-bad-luck.png');
await tab(3); await app.locator('.paper').first().screenshot({ path: img + '5-report.png' }); await app.locator('.paper.letter').screenshot({ path: img + '6-owner-letter.png' });
copyFileSync(box + 'Example/Juniper Court.xlsx', join(tmp, 'x.xlsx')); run('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', tmp, join(tmp, 'x.xlsx')]); run('pdftoppm', ['-png', '-r', '200', '-f', '1', '-l', '1', '-singlefile', join(tmp, 'x.pdf'), join(tmp, 'x')]);
run('convert', [join(tmp, 'x.png'), '-trim', '+repage', '-bordercolor', 'white', '-border', '40', '-resize', '1600x', '-gravity', 'north', '-extent', '1600x1000', '-colors', '128', root + 'site/img/excel.png']); copyFileSync(root + 'site/img/excel.png', img + '7-excel.png');

/* Shop cover, from the landing page's own street */
const cover = await (await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 })).newPage(); await cover.goto('file://' + root + 'dist/site/index.html');
await cover.evaluate(() => { const r = document.querySelector('#yr'); r.value = 9; r.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('.bar').remove(); document.querySelector('.cta').innerHTML = '<span class="logo" style="font-size:34px;padding:13px 19px 9px">Roofyear</span><span style="font-size:23px;font-weight:600">30-year reserve planner for small HOA and condo boards</span>'; document.querySelector('.hero .sub').remove(); });
await cover.addStyleTag({ content: '.hero{height:720px;display:flex;flex-direction:column}.hero .w{padding-top:62px;width:100%}.hero h1{font-size:74px!important;margin-bottom:26px}.scenebox{margin-top:auto}.skip{display:none}' }); await cover.waitForTimeout(500); await cover.screenshot({ path: img + '1-cover.png' });
await browser.close(); console.log('Listo:', zip, readdirSync(box).join(', '));
