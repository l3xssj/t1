/* Motor de animación sin reloj: pinta(t) deja la pantalla exactamente como toca en el segundo t. */
const L = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sal = (x) => 1 - (1 - L(x)) ** 3, ida = (x) => ((x = L(x)), x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2), bote = (x) => ((x = L(x)), 1 + 2.3 * (x - 1) ** 3 + 1.3 * (x - 1) ** 2);
const azar = (s) => { let a = [...String(s)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0; return () => ((a = (a + 0x6d2b79f5) >>> 0), (((t) => ((t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)), ((t ^ (t >>> 14)) >>> 0) / 4294967296))(Math.imul(a ^ (a >>> 15), 1 | a)))); };
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
let ESC = [], MODO = 'video';
/* data-a="efecto:momento:…; …"  Momento 0 = entra la escena; 1, 2, 3 = marcas ^ del guion. */
function prepara(el, i) {
  const s = VIDEO.escenas[i], T = TIEMPOS.escenas[i], fin = TIEMPOS.escenas[i + 1]?.ini ?? TIEMPOS.dur; const c = (k) => (k == 0 ? T.ini : T.cues[k - 1] ?? 1e9);
  const an = $$('[data-a]', el).map((n) => ({ n, l: n.dataset.a.split(';').map((x) => x.trim().split(':')), txt: n.textContent })); const tk = $$('[data-t]', el).map((n) => ({ n, f: TICK[n.dataset.t], p: s.p ?? {} }));
  const lz = $('.lz', el), caja = (q) => { const n = lz.querySelector(q); if (!n) throw new Error(`${VIDEO.id} escena ${i + 1}: no existe ${q}`); const a = n.getBoundingClientRect(), b = lz.getBoundingClientRect(); return [a.left - b.left, a.top - b.top, a.width, a.height]; };
  const aros = Object.entries(s.foco ?? {}).map(([k, q], j, todos) => { const [x, y, w, h] = caja(q), d = document.createElement('div'); d.className = 'aro'; d.style.cssText = `left:${x - 15}px;top:${y - 13}px;width:${w + 14}px;height:${h + 10}px`; lz.append(d); return { d, k, sig: todos[j + 1]?.[0] }; });
  let cur; if (s.cursor) { cur = { p: s.cursor.map(([k, q]) => { const [x, y, w, h] = caja(q); return [k, x + Math.min(w * .5, 260), y + h * .55]; }), d: Object.assign(document.createElement('div'), { className: 'cursor', innerHTML: '<svg viewBox="0 0 24 24"><path d="M4 2l15 11.500-7 .9 4.200 7.100-3.200 1.700-4-7.200L4 21z" fill="#fff" stroke="#10261f" stroke-width="1.600" stroke-linejoin="round"/></svg>' }), o: Object.assign(document.createElement('div'), { className: 'onda' }) }; lz.append(cur.d, cur.o); }
  return { el, i, s, ini: T.ini, fin, c, an, tk, aros, cur, menus: $$('[data-m]', el) };
}
function aplica(E, t) {
  /* acercamiento muy lento: la imagen nunca se queda quieta */
  if (E.fin && E.s.tipo !== 'cierre') { const z = $('.lz', E.el); if (z) z.style.transform = `scale(${(1 + .03 * L((t - E.ini) / Math.max(3, E.fin - E.ini))).toFixed(5)})`; }
  for (const { n, l, txt } of E.an) { let x = 0, y = 0, e = 1, r = 0, o = 1, usa = false;
    for (const [f, k, a, b, d, u] of l) { const q = t - E.c(k);
      if (f === 've') { const p = E.i === 0 && k == 0 ? 1 : sal(q / .32); o *= p; y += (1 - p) * 34; usa = true; }
      else if (f === 'pop') { const p = E.i === 0 && k == 0 ? 1 : bote(q / .34); o *= L(q / .12 + (E.i === 0 && k == 0 ? 1 : 0)); e *= .6 + .4 * p; usa = true; }
      else if (f === 'va') { o *= 1 - L(q / .25); usa = true; }
      else if (f === 'on') n.classList.toggle('on', q >= 0 && (a === undefined || t < E.c(a)));
      else if (f === 'ancho') n.style.width = +a + (b - a) * sal(q / (d || .8)) + '%';
      else if (f === 'attr') n.setAttribute(a, q >= 0 ? b : d);
      else if (f === 'traza') { const p = ida(q / (a || .6)); n.style.strokeDasharray = 1; n.style.strokeDashoffset = 1 - p; n.style.visibility = p > .001 ? '' : 'hidden'; }
      else if (f === 'num') n.textContent = Math.round(+a + (b - a) * sal(q / (d || .8))).toLocaleString('es-ES', { useGrouping: false }) + (u ?? '');
      else if (f === 'mueve') { const p = ida(q / (d || .55)); x += a * p; y += b * p; usa = true; }
      else if (f === 'desde') { const p = ida(q / (d || .55)); x += a * (1 - p); y += b * (1 - p); usa = true; }
      else if (f === 'gira') { r += ((t % k) / k) * 360; usa = true; }
      else if (f === 'inclina') { const p = ida(q / .4); r += +a + (b - a) * p; usa = true; }
      else if (f === 'tecla') { const h = q >= 0 && q < 99; n.classList.toggle('on', h); y += h ? 15 * L(q / .07) : 0; usa = true; }
      else if (f === 'escribe') n.textContent = txt.slice(0, Math.round(txt.length * L(q / (a || .7))));
      else if (f === 'late') { e *= 1 + .035 * Math.sin((t - E.ini) * 5.2); usa = true; }
      else if (f === 'pulso2') { const p = L(q / .3); e *= 1 + .05 * Math.sin(p * Math.PI); usa = true; }
      else if (f === 'pulso') { const p = L(q / .4); e *= 1 + .16 * Math.sin(p * Math.PI); usa = true; } }
    if (usa) { n.style.opacity = o; n.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${e.toFixed(4)})`; } }
  for (const { n, f, p } of E.tk) f(n, t - E.ini, E.s.p ?? {}, (k) => t - E.c(k), E);
  for (const { d, k, sig } of E.aros) { const q = t - E.c(k), p = bote(q / .3), v = L(q / .1) * (sig !== undefined ? 1 - L((t - E.c(sig)) / .15) : 1); d.style.opacity = v; d.style.transform = `scale(${1.25 - .25 * p})`; }
  for (const m of E.menus) { const q = t - E.c(m.dataset.m); m.style.opacity = L((q - .12) / .12); m.style.transform = `translateY(${(1 - sal((q - .12) / .2)) * -18}px)`; }
  if (E.cur) { const { p, d, o } = E.cur; let x = 860, y = 760; const v = L((t - E.ini) / .2); let w = 0; p.forEach(([k, X, Y]) => { const q = ida((t - E.c(k) + .5) / .5); x += (X - x) * q; y += (Y - y) * q; const h = (t - E.c(k)) / .38; if (h >= 0 && h < 1) { w = 1 - h; o.style.left = X + 'px'; o.style.top = Y + 'px'; o.style.transform = `scale(${.3 + h})`; } }); d.style.opacity = v; d.style.transform = `translate(${x}px,${y}px)`; o.style.opacity = w; }
}
function pinta(t) {
  const n = ESC.length; let act = 0; for (let i = 0; i < n; i++) if (t >= ESC[i].ini) act = i;
  ESC.forEach((E, i) => { const dentro = i === act, sale = i === act - 1 && t < ESC[act].ini + .24; E.el.style.visibility = dentro || sale ? 'visible' : 'hidden'; if (!dentro && !sale) return;
    const p = i === 0 ? 1 : sal((t - E.ini) / .36), q = sale ? L((t - ESC[act].ini) / .24) : 0; E.el.style.transform = `translateX(${((1 - p) * 180 - q * q * 220).toFixed(2)}px)`; E.el.style.opacity = Math.min(L((t - E.ini) / .14 + (i === 0 ? 1 : 0)), 1 - q); if (dentro) aplica(E, t); });
  const s = TIEMPOS.subs.find((x) => t >= x.ini - .04 && t < x.fin), caja = $('.sub'); if (s !== pinta.s) { pinta.s = s; caja.innerHTML = s ? `<p${s.p.map((x) => x[0]).join(' ').length > 34 ? ' class="lg"' : ''}><span>${nb(s.p.map(([d, k]) => (k ? `<b>${d}</b>` : d)).join(' '))}</span></p>` : ''; } if (s) { const p = sal((t - s.ini + .04) / .14); caja.style.transform = `scale(${.93 + .07 * p})`; caja.style.opacity = .35 + .65 * p; }
  const u = t / TIEMPOS.dur; $('#luz').setAttribute('x2', 952 * u); $('#gota').setAttribute('cx', 952 * u); $$('.via').forEach((v) => v.classList.toggle('on', +v.dataset.x <= 952 * u + 1)); $$('.via').forEach((v) => v.setAttribute('fill', v.classList.contains('on') ? 'var(--oro)' : 'var(--bg)'));
  $$('.corriente').forEach((c, i) => { c.style.strokeDasharray = '70 2600'; c.style.strokeDashoffset = -((t * 230 + i * 900) % 2670) + 70; });
}
function fondo(id) { const r = azar(id), p = []; for (let i = 0; i < 15; i++) { let x = Math.round(r() * 27) * 40, y = r() < .5 ? 1500 + Math.round(r() * 8) * 40 : Math.round(r() * 47) * 40, d = `M${x} ${y}`, dir = r() < .5 ? 1 : -1; const pts = [[x, y]]; for (let k = 0; k < 3; k++) { const a = 80 + Math.round(r() * 7) * 40; if (k % 2) { x += dir * a * .5; y += a * .5; } else if (r() < .5) x += dir * a; else y += a; d += ` L${x} ${y}`; pts.push([x, y]); } p.push(`<path d="${d}" fill="none" stroke="var(--ln)" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" opacity=".42"/>${i < 4 ? `<path class="corriente" d="${d}" fill="none" stroke="var(--oro)" stroke-width="7" stroke-linecap="round" opacity=".8"/>` : ''}<circle cx="${pts[0][0]}" cy="${pts[0][1]}" r="13" fill="var(--bg)" stroke="var(--ln)" stroke-width="7" opacity=".6"/><circle cx="${x}" cy="${y}" r="13" fill="var(--bg)" stroke="var(--ln)" stroke-width="7" opacity=".6"/>`); }
  return `<svg viewBox="0 0 1080 1920">${p.join('')}${Array.from({ length: 24 }, (_, i) => `<rect x="${66 + i * 40 - (i > 7 ? 0 : 6)}" y="1822" width="28" height="98" rx="4" fill="var(--oro)"/>`).filter((_, i) => i !== 8).join('')}</svg>`; }
/* un número y su unidad no se separan */
const nb = (x) => x.replace(/(\d)((?:<\/b>)?) (?=(?:<b>)?(?:Hz|GB|TB|FPS|%|€|W|MB|mm|gigas|pines)(?![a-z]))/g, '$1$2\u00a0').replace(/Windows (1[01])\b/g, 'Windows\u00a0$1');
const titulo = (s) => `<h2${s.t.length > 26 ? ' class="largo"' : ''}>${nb(s.t)}</h2>`;
function escena(s) { const f = TIPOS[s.tipo]; if (!f) throw new Error('tipo ' + s.tipo); return f(s); }
function monta() {
  const v = document.createElement('div'); v.id = 'v'; v.className = 'c' + VIDEO.cat; document.body.append(v);
  v.innerHTML = `<div id="fondo">${fondo(VIDEO.id)}</div><div class="marca">${LOGO}${NOMBRE}</div><svg class="pista" viewBox="0 0 952 26"><line x1="0" x2="952" y1="13" y2="13" stroke="var(--ln)" stroke-width="8" stroke-linecap="round"/><line id="luz" x1="0" x2="0" y1="13" y2="13" stroke="var(--oro)" stroke-width="8" stroke-linecap="round"/>${TIEMPOS.escenas.slice(1).map((e) => { const x = (952 * e.ini) / TIEMPOS.dur; return `<circle class="via" data-x="${x}" cx="${x}" cy="13" r="10" stroke="var(--oro)" stroke-width="5"/>`; }).join('')}<circle id="gota" cy="13" r="12" fill="#ffe39a"/></svg><div class="sub"></div>`;
  if (MODO === 'portada') { v.classList.add('portada'); $('.pista').remove(); $('.sub').remove(); const s = { ...VIDEO.escenas[0], t: nb(VIDEO.portada) }; const d = document.createElement('div'); d.className = 'esc'; d.innerHTML = `<h2${s.t.length > 20 || /[^\s¿?:]{11}/.test(s.t) ? ' class="largo"' : ''}>${s.t}</h2><div class="lz">${DIB[s.dib](s.p ?? {})}</div>`; v.append(d); const E = { el: d, i: 0, s, ini: 0, c: (k) => (k == 0 ? 0 : 1), an: $$('[data-a]', d).map((n) => ({ n, l: n.dataset.a.split(';').map((x) => x.trim().split(':')), txt: n.textContent })), tk: $$('[data-t]', d).map((n) => ({ n, f: TICK[n.dataset.t] })), aros: [], menus: [] }; aplica(E, 2.2); $$('.corriente').forEach((c) => c.remove()); return; }
  ESC = VIDEO.escenas.map((s, i) => { const d = document.createElement('div'); d.className = `esc ${s.tipo === 'gancho' ? 'gancho' : s.tipo === 'cierre' ? 'cie' : ''}`; d.innerHTML = escena(s); v.insertBefore(d, $('.sub')); return prepara(d, i); });
  for (const E of ESC) { const lz = $('.lz', E.el), h = E.el.scrollHeight; if (h > 962) window.AVISOS.push(`escena ${E.i + 1}: contenido de ${h}px (caben 960)`); if (E.el.scrollWidth > 954 && !E.s.cursor) window.AVISOS.push(`escena ${E.i + 1}: ancho ${E.el.scrollWidth}`); }
}
window.AVISOS = [];
