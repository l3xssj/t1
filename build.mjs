/* Builds everything from config.json: the free app, the full app and the website. Run: npm run release (or npm run build, without the ZIP and images)
   dist/site/   -> goes to the public "cuadrantia" repository, folder roofyear/
   dist/paid/   -> goes in the store download. Never publish it. */
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync } from 'node:fs';
const root = new URL('.', import.meta.url).pathname, read = p => readFileSync(root + p, 'utf8');
const write = (p, s) => { mkdirSync((root + p).replace(/[^/]+$/, ''), { recursive: true }); writeFileSync(root + p, s); };
const C = JSON.parse(process.env.ROOFYEAR_CONFIG || read('config.json')), out = process.env.ROOFYEAR_OUT || 'dist', sale = !!C.buyUrl;
const fail = m => { console.error('\nNo se ha generado nada: ' + m + '\n'); process.exit(1); };
if (!/^https:\/\/.+\/$/.test(C.siteUrl)) fail('siteUrl tiene que empezar por https:// y acabar en /');
if (sale && !/^https:\/\//.test(C.buyUrl)) fail('buyUrl tiene que ser un enlace https://');
if (sale && (!C.seller.name || !C.seller.email)) fail('para activar la venta hay que rellenar seller.name y seller.email en config.json. Una web que vende tiene que decir quién vende.');
if (sale && !/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(C.seller.email)) fail('seller.email no parece un correo válido.');
if (sale && (!C.seller.address || !C.seller.taxId)) console.warn('Aviso: faltan seller.address o seller.taxId. Mira business/LEGAL_CHECKLIST.md antes de publicar.');
const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m])), attr = esc;
const day = new Date(C.updated + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/* ---------- app ---------- */
const src = n => read('app/src/' + n).trim(), icon = 'data:image/svg+xml,' + encodeURIComponent(read('site/icon.svg').trim());
function app(full) {
  const js = [src('engine.js'), src('library.js'), ...(full ? [src('xlsx.js')] : []), src('app.js')].join('\n\n');
  if (/<\/script/i.test(js)) fail('el código contiene </script>');
  const flags = `window.ROOFYEAR_FULL=${full};window.ROOFYEAR_HOME=${JSON.stringify(C.siteUrl)};window.ROOFYEAR_PRICE=${C.price};window.ROOFYEAR_VERSION=${JSON.stringify(C.version)};`;
  const head = full ? '<meta name="robots" content="noindex">' : `<meta name="description" content="Free reserve planner for small HOAs and condos. Runs in your browser, no account."><link rel="canonical" href="${C.siteUrl}app/">`;
  const parts = { TITLE: full ? 'Roofyear reserve planner' : 'Roofyear reserve planner (free version)', HEAD: head, ICON: icon, CSS: src('style.css'), FLAGS: flags, JS: js };
  return src('shell.html').replace(/\{\{(\w+)\}\}/g, (_, k) => parts[k]) + '\n';
}

/* ---------- website ---------- */
const NAV = [['reserve-study-yourself/', 'How to do your own reserve study'], ['how-much-in-reserves/', 'How much should be in reserves'], ['reserve-study-excel/', 'Reserve study formulas for Excel'], ['special-assessment-or-dues/', 'Special assessment or higher dues'], ['15-percent-reserve-rule/', 'The 15% reserve rule for 2027'], ['percent-funded-calculator/', 'Percent funded calculator'], ['reserve-study-rules-by-state/', 'Rules by state'], ['compare/', 'Compare your options'], ['help/', 'User guide'], ['privacy/', 'Privacy'], ['terms/', 'Terms and refunds']];
const header = up => `<a class="skip" href="#main">Skip to the content</a><header class="bar"><div class="w"><a class="logo" href="${up || './'}">Roofyear</a><a class="hide" href="${up}reserve-study-yourself/">Guide</a><a class="hide" href="${up}compare/">Compare</a><a href="${up}#price">Price</a><a class="btn" href="${up}app/">Try it free</a></div></header>`;
const footer = up => `<footer><div class="w"><nav aria-label="Footer">${NAV.map(([h, t]) => `<a href="${up}${h}">${t}</a>`).join('')}<a href="${attr(C.contactUrl)}" rel="noopener">Contact</a>${sale ? `<a href="${up}terms/#withdraw">Withdraw from contract here</a>` : ''}</nav><p>Roofyear is a planning tool made by an independent developer. It is not a professional reserve study or a structural integrity reserve study, and it is not legal, engineering, lending or financial advice. It has no connection with Fannie Mae, Freddie Mac, the Community Associations Institute or any company named on this site.</p></div></footer>`;
const counter = C.goatcounter ? `<script data-goatcounter="https://${C.goatcounter}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>` : '';
/* On phones the comparison tables become a list, so each cell needs its column name. */
const label = s => s.replace(/<table class="cmp">[\s\S]*?<\/table>/g, t => { const heads = [...t.match(/<thead>[\s\S]*?<\/thead>/)[0].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map(m => m[1].replace(/<[^>]+>/g, '')); return t.replace(/<tbody>[\s\S]*<\/tbody>/, b => b.replace(/<tr[^>]*>[\s\S]*?<\/tr>/g, r => { let i = -1; return r.replace(/<(t[hd])/g, (m, tag) => { i++; return i && heads[i] ? `<${tag} data-l="${attr(heads[i])}"` : m; }); })); });
const fill = (s, up) => label(s)
  .replace(/<!--sale-->([\s\S]*?)<!--else-->([\s\S]*?)<!--\/sale-->/g, (_, a, b) => sale ? a : b)
  .replace(/<!--stats-->([\s\S]*?)<!--else-->([\s\S]*?)<!--\/stats-->/g, (_, a, b) => C.goatcounter ? a : b)
  .replace(/\{\{HEADER\}\}/g, () => header(up)).replace(/\{\{FOOTER\}\}/g, () => footer(up)).replace(/\{\{SITE\}\}/g, C.siteUrl).replace(/\{\{CONTACT\}\}/g, attr(C.contactUrl)).replace(/\{\{BUY\}\}/g, attr(C.buyUrl))
  .replace(/\{\{PRICE\}\}/g, C.price).replace(/\{\{UPDATED\}\}/g, day).replace(/\{\{VERSION\}\}/g, C.version)
  .replace(/\{\{SELLER_EMAIL\}\}/g, () => attr(C.seller.email))
  .replace(/\{\{SELLER\}\}/g, () => [C.seller.name, C.seller.address, C.seller.taxId && 'Tax ID ' + C.seller.taxId].filter(Boolean).map(esc).join('<br>') + (C.seller.email ? `<br><a href="mailto:${attr(C.seller.email)}">${esc(C.seller.email)}</a>` : ''))
  .replace('</body>', () => counter + '</body>');
const cta = `<div class="box"><h2 style="margin-top:0">Do it in Roofyear</h2><p>The free version handles up to 8 components, with no account.</p><a class="btn" href="../app/">Start a plan for free</a></div>`;
const S = `${out}/site/`; rmSync(root + out + '/site', { recursive: true, force: true });
const siteOnly = process.argv[2] === 'site'; if (!siteOnly) rmSync(root + out + '/paid', { recursive: true, force: true });
const urls = [''];
for (const f of readdirSync(root + 'site/pages').sort()) {
  const slug = f.replace('.html', ''), raw = read('site/pages/' + f), nl = raw.indexOf('\n'), m = JSON.parse(raw.slice(4, nl).replace(/-->$/, '')), [body, scripts = ''] = raw.slice(nl + 1).split('<!--scripts-->'), url = C.siteUrl + slug + '/';
  const ld = m.article ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: m.title, description: m.description, dateModified: C.updated, mainEntityOfPage: url, image: C.siteUrl + 'img/share.jpg', author: { '@type': 'Organization', name: 'Roofyear', url: C.siteUrl }, publisher: { '@type': 'Organization', name: 'Roofyear' } })}</script>` : '';
  const crumbs = m.noindex ? '' : `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Roofyear', item: C.siteUrl }, { '@type': 'ListItem', position: 2, name: m.title.replace(/ \| Roofyear$/, ''), item: url }] })}</script>`;
  write(S + slug + '/index.html', fill(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(m.title)}</title><meta name="description" content="${attr(m.description)}">
${m.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}<link rel="icon" href="../icon.svg"><link rel="preload" href="../overpass.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="../site.css">
<meta property="og:type" content="article"><meta property="og:site_name" content="Roofyear"><meta property="og:title" content="${attr(m.title)}"><meta property="og:description" content="${attr(m.description)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${C.siteUrl}img/share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Roofyear, a reserve planner for small HOA and condo boards"><meta name="twitter:card" content="summary_large_image">
${ld}${crumbs}</head><body>${header('../')}<main id="main">${body.trim().replace('{{CTA}}', cta)}</main>${footer('../')}${scripts.trim()}</body></html>
`, '../'));
  if (!m.noindex) urls.push(slug + '/');
}
write(S + 'index.html', fill(read('site/index.html'), ''));
for (const f of ['site.css', 'scene.js', 'overpass.woff2', 'OVERPASS-LICENSE.txt', 'icon.svg', 'img', 'files']) cpSync(root + 'site/' + f, root + S + f, { recursive: true });
for (const f of ['engine.js', 'library.js']) write(S + f, src(f) + '\n');
write(S + 'app/index.html', app(false)); urls.push('app/');
write(S + 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${C.siteUrl}${u}</loc><lastmod>${C.updated}</lastmod></url>`).join('')}</urlset>\n`);
if (!siteOnly) write(`${out}/paid/Roofyear.html`, app(true));
console.log(`Listo. Web en ${S} (${urls.length} páginas en el mapa). Venta ${sale ? 'ACTIVADA: ' + C.buyUrl : 'desactivada: la web dice que todavía no está a la venta'}.`);
