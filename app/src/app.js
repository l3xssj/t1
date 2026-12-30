(function () {
  'use strict';
  const E = Engine, L = Lib, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const FREE_MAX = 8, KEY = 'roofyear.plan', TABS = [['assoc', '1. Association'], ['comps', '2. Components'], ['plan', '3. Funding plan'], ['report', '4. Report']];
  const esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const usd = (n, d) => (n < 0 && Math.round(Math.abs(n) * (d ? 100 : 1)) ? '-$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  const p1 = n => n === null ? 'n/a' : (Math.round(n * 10) / 10) + '%';
  const PLAN = { current: ['Keep today\'s contribution', 'What happens if nothing changes'], baseline: ['Never run out', 'The least that keeps the balance above zero'], threshold: ['Keep a cushion', 'Never drops below the amount you set'], full: ['Fully fund the reserve', 'Catches up with wear and stays caught up'], custom: ['Your own number', 'Type a yearly contribution'] };
  const SW = { roof: '<rect width="26" height="26" fill="#59463f"/><path d="M0 9h26M0 18h26M7 0v9M20 0v9M13 9v9M7 18v8M20 18v8" stroke="#8a7269" stroke-width="1.6"/>', paving: '<rect width="26" height="26" fill="#4c565b"/><path d="M13 2v6M13 11v6M13 20v5" stroke="#f6be00" stroke-width="2.4"/>', paint: '<rect width="26" height="26" fill="#7fa8b8"/><path d="M0 6.5h26M0 13h26M0 19.5h26" stroke="#5d8797" stroke-width="1.6"/>', fence: '<rect width="26" height="26" fill="#cfe0c4"/><path d="M3 26V8l3-4 3 4v18zM11 26V8l3-4 3 4v18zM19 26V8l3-4 3 4v18z" fill="#a9743f"/>', grounds: '<rect width="26" height="26" fill="#6f9b52"/><circle cx="9" cy="10" r="6" fill="#4d7736"/><circle cx="18" cy="17" r="6" fill="#4d7736"/>', building: '<rect width="26" height="26" fill="#ac6a50"/><path d="M0 9h26M0 18h26M13 0v9M6 9v9M19 9v9M13 18v8" stroke="#dcb3a3" stroke-width="1.6"/>', systems: '<rect width="26" height="26" fill="#8d979c"/><path d="M5 6h16M5 11h16M5 16h16M5 21h16" stroke="#e4e9eb" stroke-width="2"/>' };
  SW.pool = '<rect width="26" height="26" fill="#2f9fc0"/><path d="M0 9q3.25-4 6.5 0t6.5 0t6.5 0t6.5 0M0 18q3.25-4 6.5 0t6.5 0t6.5 0t6.5 0" stroke="#d6f1f8" stroke-width="2" fill="none"/>';
  const swatch = k => `<svg class="sw" viewBox="0 0 26 26" aria-hidden="true">${SW[k] || SW.building}</svg>`;

  let plan = null, tab = 'assoc', open = null, undo = null, canStore = true;
  const uid = () => 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const blank = () => ({ v: 1, name: '', place: '', state: '', units: '', startYear: new Date().getMonth() > 5 ? new Date().getFullYear() + 1 : new Date().getFullYear(), startBalance: '', budget: '', contribution: '', increase: 0.03, interest: 0.02, inflation: 0.03, threshold: 10000, fullBy: 15, plan: 'threshold', custom: '', specials: [], groups: [], components: [], preparedBy: '', visitDate: '', notes: '' });

  /* Accept only the shape we know. A file from someone else must not be able to break the app. */
  function clean(d) {
    if (!d || typeof d !== 'object' || !Array.isArray(d.components)) throw new Error('shape');
    const b = blank(), o = {}, str = v => String(v === null || v === undefined ? '' : v).slice(0, 2000), val = v => v === '' || v === null || v === undefined ? '' : E.num(v);
    for (const k of Object.keys(b)) o[k] = d[k] === undefined ? b[k] : d[k];
    for (const k of ['name', 'place', 'state', 'plan', 'preparedBy', 'visitDate', 'notes']) o[k] = str(o[k]);
    for (const k of ['units', 'startYear', 'startBalance', 'budget', 'contribution', 'threshold', 'fullBy', 'custom']) o[k] = val(o[k]);
    for (const k of ['increase', 'interest', 'inflation']) o[k] = Math.min(0.5, Math.max(-0.2, E.num(o[k])));
    if (!Object.hasOwn(PLAN, o.plan)) o.plan = 'threshold'; o.v = 1; o.sample = !!d.sample;
    const arr = a => Array.isArray(a) ? a.filter(x => x && typeof x === 'object').slice(0, 500) : [];
    o.components = arr(o.components).map(c => ({ id: uid(), name: str(c.name), cat: Object.hasOwn(L.CATS, c.cat) ? c.cat : 'building', qty: val(c.qty), unit: str(c.unit), unitCost: val(c.unitCost), ul: val(c.ul), rul: val(c.rul), oneTime: !!c.oneTime, source: str(c.source), note: str(c.note) }));
    o.specials = arr(o.specials).map(s => ({ id: uid(), year: val(s.year), amount: val(s.amount), label: str(s.label) }));
    o.groups = arr(o.groups).map(g => ({ id: uid(), name: str(g.name), count: val(g.count), share: val(g.share) }));
    return o;
  }
  function store() { try { localStorage.setItem(KEY, JSON.stringify(plan)); canStore = true; } catch (e) { canStore = false; } const s = $('.state'); if (s) s.textContent = canStore ? 'Saved in this browser' : 'Not saved. Use Save file.'; }
  function load() { try { const t = localStorage.getItem(KEY); if (t) plan = clean(JSON.parse(t)); } catch (e) { plan = null; } }

  function toast(msg, undoFn) {
    $$('.toast').forEach(t => t.remove());
    const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.innerHTML = `<span>${esc(msg)}</span>`;
    if (undoFn) { const b = document.createElement('button'); b.textContent = 'Undo'; b.onclick = () => { undoFn(); t.remove(); }; t.append(b); }
    document.body.append(t); setTimeout(() => t.remove(), undoFn ? 9000 : 4500);
  }
  function download(name, data, type) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  const slug = () => (plan.name || 'reserve-plan').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'reserve-plan';

  /* ---------- maths shared by the screens ---------- */
  function calc() {
    const all = E.solveAll(plan); let k = plan.plan; if (!all[k] || all[k].contribution === null) k = 'current';
    return { all, k, chosen: all[k], pf: E.percentFunded(plan), home: E.perHome(plan, all[k].contribution), lender: E.lenderCheck(plan, all[k].contribution) };
  }

  /* ---------- charts: two panels, one shared time axis ---------- */
  const narrow = () => innerWidth < 700;
  function chart(p, id, ref) {
    const N = narrow(), W = N ? 460 : 1000, l = N ? 54 : 74, r = N ? 8 : 12, h1 = N ? 220 : 230, h2 = 112, iw = W - l - r, bw = iw / 30, X = i => l + bw * i + bw / 2;
    const rows = p.rows, vals = rows.map(x => x.end).concat(0, E.num(plan.startBalance), ref ? ref.rows.map(x => x.end) : []);
    const nice = v => { const m = Math.pow(10, Math.floor(Math.log10(v || 1))); return [1, 2, 2.5, 5, 10].map(k => k * m).find(k => k >= v) || v; };
    const step = nice((Math.max(...vals) - Math.min(...vals)) / 4 || 1000), top = Math.ceil(Math.max(...vals) / step) * step || step, bot = Math.floor(Math.min(...vals) / step) * step;
    const Y = v => 14 + (top - v) / (top - bot) * (h1 - 28), short = v => (v < 0 ? '-' : '') + '$' + (Math.abs(v) >= 1e6 ? (Math.abs(v) / 1e6).toFixed(Math.abs(v) % 1e6 ? 1 : 0) + 'M' : Math.abs(v) >= 1e3 ? Math.round(Math.abs(v) / 100) / 10 + 'k' : Math.round(Math.abs(v)));
    let g = ''; for (let v = bot; v <= top + step / 2; v += step) g += `<line x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${Math.abs(v) < step / 9 ? '#4d5f67' : '#dbe4e8'}"/><text x="${l - 9}" y="${Y(v) + 4}" text-anchor="end">${short(v)}</text>`;
    const path = q => 'M' + q.rows.map((x, i) => `${X(i).toFixed(1)} ${Y(x.end).toFixed(1)}`).join('L'), z = Y(0), area = path(p) + `L${X(29)} ${z}L${X(0)} ${z}Z`;
    const cid = 'cl' + id, neg = p.firstNegative;
    const mx = Math.max(1, ...rows.map(x => x.expense)), bh = v => v / mx * (h2 - 26);
    const ticks = o => rows.map((x, i) => i % (N ? 10 : 5) === 0 || i === 29 ? `<text x="${X(i)}" y="${o}" text-anchor="middle">${x.year}</text>` : '').join('');
    return `<div class="chart" data-chart="${id}"><p class="ct" id="h${id}a">Reserve balance at the end of each year</p>
      <svg viewBox="0 0 ${W} ${h1}" role="img" aria-labelledby="h${id}a" data-h="${h1}"><defs><clipPath id="${cid}u"><rect x="0" y="0" width="${W}" height="${z}"/></clipPath><clipPath id="${cid}d"><rect x="0" y="${z}" width="${W}" height="${h1}"/></clipPath></defs>${g}
      <path d="${area}" fill="#00664f" opacity=".12" clip-path="url(#${cid}u)"/><path d="${area}" fill="#ac3a20" opacity=".16" clip-path="url(#${cid}d)"/>
      ${ref ? `<path d="${path(ref)}" fill="none" stroke="#6d7b82" stroke-width="2" stroke-dasharray="5 5"/>` : ''}
      <path d="${path(p)}" fill="none" stroke="#00664f" stroke-width="2.6" stroke-linejoin="round" clip-path="url(#${cid}u)"/><path d="${path(p)}" fill="none" stroke="#ac3a20" stroke-width="2.6" stroke-linejoin="round" clip-path="url(#${cid}d)"/>
      ${neg ? `<g transform="translate(${X(neg.y)} ${z})"><path d="M0-11L11 0 0 11-11 0Z" fill="#f6be00" stroke="#17252b" stroke-width="1.8"/><path d="M0-5v5.5M0 3.500v1.500" stroke="#17252b" stroke-width="2"/><text x="${neg.y > 22 ? -17 : 17}" y="-14" ${neg.y > 22 ? 'text-anchor="end"' : ''} style="fill:#17252b;font-weight:700;font-size:14px">Runs out in ${neg.year}</text></g>` : ''}
      <line class="cur" y1="0" y2="${h1}" stroke="#17252b" visibility="hidden"/></svg>
      <p class="ct" id="h${id}b" style="margin:10px 0 6px">Money spent each year, with inflation</p><svg viewBox="0 0 ${W} ${h2}" role="img" aria-labelledby="h${id}b">
      <line x1="${l}" x2="${W - r}" y1="${h2 - 20}" y2="${h2 - 20}" stroke="#4d5f67"/><text x="${l - 9}" y="${h2 - 16}" text-anchor="end">$0</text><text x="${l - 9}" y="${h2 - 16 - bh(mx)}" text-anchor="end">${short(mx)}</text>
      ${rows.map((x, i) => x.expense ? `<path d="M${X(i) - bw / 2 + (N ? 1.5 : 3)} ${h2 - 20}v${-Math.max(2, bh(x.expense)) + 3}q0-3 3-3h${Math.max(1, bw - (N ? 9 : 12))}q3 0 3 3v${Math.max(2, bh(x.expense)) - 3}z" fill="#6d7b82"/>` : '').join('')}${ticks(h2 - 3)}
      <line class="cur" y1="0" y2="${h2 - 20}" stroke="#17252b" visibility="hidden"/></svg>
      ${ref ? '<p class="hint">Dashed line: today\'s contribution, for comparison.</p>' : ''}<div class="tip" hidden></div></div>`;
  }
  function wireChart(root, p) {
    const tip = $('.tip', root), svgs = $$('svg', root); if (!tip) return;
    const at = ev => {
      const b = svgs[0].getBoundingClientRect(), N = narrow(), W = N ? 460 : 1000, l = N ? 54 : 74, iw = W - l - (N ? 8 : 12), k = b.width / W, i = Math.floor(((ev.clientX - b.left) / k - l) / (iw / 30));
      if (i < 0 || i > 29) return hide(); const x = p.rows[i], cx = l + iw / 30 * (i + .5);
      $$('.cur', root).forEach(c => { c.setAttribute('x1', cx); c.setAttribute('x2', cx); c.setAttribute('visibility', 'visible'); });
      tip.innerHTML = `<b>${x.year}</b><span><em>Start</em>${usd(x.start)}</span><span><em>Paid in</em>${usd(x.contribution + x.special)}</span><span><em>Spent</em>${usd(x.expense)}</span><span><em>End</em>${usd(x.end)}</span>${x.items.length ? '<em>' + x.items.slice(0, 4).map(i => esc(i.name)).join(', ') + (x.items.length > 4 ? ' and ' + (x.items.length - 4) + ' more' : '') + '</em>' : ''}`;
      tip.hidden = false; const box = root.getBoundingClientRect(), left = b.left - box.left + cx * k; tip.style.left = Math.max(4, Math.min(box.width - 238, left + (left > box.width / 2 ? -244 : 14))) + 'px'; tip.style.top = '48px';
    };
    const hide = () => { tip.hidden = true; $$('.cur', root).forEach(c => c.setAttribute('visibility', 'hidden')); };
    svgs.forEach(s => { s.addEventListener('pointermove', at); s.addEventListener('pointerdown', at); s.addEventListener('pointerleave', hide); });
  }

  /* ---------- fields ---------- */
  const f = (label, path, o) => { o = o || {}; let v = path.split('.').reduce((a, k) => a && a[k], plan); if (o.pct && v !== '') v = Math.round(v * 10000) / 100;
    const attrs = `data-p="${path}" ${o.pct ? 'data-pct' : ''} ${o.text ? '' : 'data-num inputmode="decimal"'} ${o.ph ? `placeholder="${esc(o.ph)}"` : ''}`;
    const input = o.area ? `<textarea rows="4" ${attrs}>${esc(v)}</textarea>` : `<input type="${o.type || 'text'}" value="${esc(v)}" ${attrs} autocomplete="off">`;
    return `<label class="${o.w || 'f4'}">${label}${o.money ? `<span class="money">${input}</span>` : o.pct ? `<span class="pct">${input}</span>` : input}${o.hint ? `<span class="hint">${o.hint}</span>` : ''}</label>`; };

  function facts(c) {
    const p = c.chosen.projection, low = p.firstNegative, ready = plan.components.some(x => E.cost(x) > 0);
    if (!ready) return '';
    return `<dl class="facts"><div><dt>Funded today</dt><dd>${p1(c.pf.percent)}<small>${usd(c.pf.balance)} saved of ${usd(c.pf.ffb)} worn away</small></dd></div>
      <div><dt>Plan: ${esc(PLAN[c.k][0].toLowerCase())}</dt><dd>${usd(c.chosen.contribution)}<small>into reserves in ${plan.startYear}</small></dd></div>
      <div><dt>Average per home</dt><dd>${usd(c.home.average, 2)}<small>a month</small></dd></div>
      <div><dt>${low ? 'Money runs out' : 'Lowest balance'}</dt><dd class="${low ? 'bad' : ''}">${low ? low.year : usd(p.low.end)}<small>${low ? 'with this plan' : 'at the end of ' + p.low.year}</small></dd></div></dl>`;
  }

  /* ---------- screens ---------- */
  const views = {
    assoc() {
      const s = L.STATES[plan.state];
      return `<h1>Your association</h1><p class="lede">A few numbers from your latest budget and bank statement. You can change any of them later.</p>
      <div class="grid">${f('Association name', 'name', { text: 1, w: 'f6' })}${f('City', 'place', { text: 1, w: 'f3' })}
      <label class="f3">State<select data-p="state" data-render><option value="">Choose</option>${L.NAMES.map(n => `<option value="${n[0]}" ${plan.state === n[0] ? 'selected' : ''}>${n[1]}</option>`).join('')}</select></label>
      ${f('Homes that share the cost', 'units', { w: 'f4' })}${f('First fiscal year of the plan', 'startYear', { w: 'f4', hint: 'Usually the year you are budgeting for' })}${f('Reserve balance when that year starts', 'startBalance', { money: 1, w: 'f4', hint: 'Cash set aside for repairs, not the operating account' })}
      ${f('Dues collected per year', 'budget', { money: 1, w: 'f6', hint: 'All homes together, from the budget. Used for the 15% lender check.' })}${f('Of that, paid into reserves per year', 'contribution', { money: 1, w: 'f6', hint: 'What you put aside today' })}</div>
      ${plan.state ? `<div class="note"><strong>${esc((L.NAMES.find(n => n[0] === plan.state) || ['', plan.state])[1])}</strong><br>${s ? `${s[1]} <a href="${s[3]}" target="_blank" rel="noopener">Read ${s[2]}</a>. Checked in December 2026; laws change and your documents may ask for more.` : 'We have not checked this state\'s rules. Look at your state statute and your governing documents to see how often a reserve study is needed and who may prepare it.'}</div>` : ''}
      <h2>Do homes pay different shares?</h2><p class="lede">Many condos split costs by ownership percentage. List each type of home and the share one of them pays. Leave this empty if everyone pays the same.</p>
      ${plan.groups.length ? `<div class="sheet comp" style="max-width:900px"><table><thead><tr><th>Type of home</th><th>How many</th><th>Share of one home, %</th><th></th></tr></thead><tbody>${plan.groups.map((g, i) => `<tr class="c"><td class="t-name" data-l="Type of home"><input data-p="groups.${i}.name" value="${esc(g.name)}" aria-label="Type of home"></td><td class="t-3" data-l="How many"><input data-num data-p="groups.${i}.count" value="${esc(g.count)}" aria-label="How many"></td><td class="t-3" data-l="Share of one home, %"><input data-num data-p="groups.${i}.share" value="${esc(g.share)}" aria-label="Share of one home, percent"></td><td class="t-act"><button class="icon del" data-a="delgroup" data-i="${i}">Remove</button></td></tr>`).join('')}</tbody></table></div>` : ''}
      <div class="row"><button class="btn alt" data-a="addgroup">Add a type of home</button></div>
      <div class="row"><button class="btn" data-a="go" data-t="comps">Continue to components</button></div>
      ${plan.components.some(c => E.cost(c) > 0) ? `<h2>When the year is over</h2><p class="lede">Move the whole plan on by one year instead of typing it again.</p><div class="row"><button class="btn alt" data-a="nextyear">Start the ${Math.round(E.num(plan.startYear)) + 1} plan${window.ROOFYEAR_FULL ? '' : ' (full version)'}</button></div>` : ''}`;
    },
    comps() {
      const cs = plan.components, total = cs.reduce((t, c) => t + E.cost(c), 0);
      const head = `<h1>What the association has to replace</h1><p class="lede">List everything shared that wears out and costs more than your operating budget can absorb. "Years left" is your judgment after walking the property: 0 means this year.</p>`;
      const buttons = `<div class="row"><button class="btn" data-a="library">Pick from the library</button><button class="btn alt" data-a="addcomp">Add a blank row</button><button class="btn alt" data-a="paste">Paste from a spreadsheet</button></div>`;
      if (!cs.length) return head + `<div class="empty"><h2 style="margin:0">Nothing on the list yet</h2><p>Start with the big ones: roofs, paving, painting and fences usually make up most of the money.</p>${buttons}</div>`;
      return head + buttons + `<div class="sheet comp"><table><thead><tr><th>Component</th><th>Quantity</th><th>Unit</th><th>Cost per unit</th><th class="n">Cost today</th><th>Useful life</th><th>Years left</th><th>Next due</th><th><span class="sr">Actions</span></th></tr></thead><tbody>${cs.map(compRow).join('')}</tbody>
      <tfoot><tr><td colspan="4"><strong>${cs.length} ${cs.length === 1 ? 'component' : 'components'}</strong></td><td class="n"><strong data-out="total">${usd(total)}</strong></td><td colspan="4"></td></tr></tfoot></table></div><div data-out="issues">${issues()}</div>
      <div class="row"><button class="btn" data-a="go" data-t="plan">Continue to the funding plan</button></div>`;
    },
    plan() {
      const c = calc();
      if (!plan.components.some(x => E.cost(x) > 0)) return `<h1>Funding plan</h1><div class="empty" style="margin-top:20px"><h2 style="margin:0">Add components first</h2><p>The plan is worked out from what wears out, when, and what it costs.</p><button class="btn" data-a="go" data-t="comps">Go to components</button></div>`;
      return `<h1>Choose how to fund it</h1><p class="lede">Each option is worked out for 30 years. Pick one and the report uses it.</p>
      <div class="plans" role="radiogroup" aria-label="Funding plan">${Object.keys(PLAN).map(k => planRow(k, c)).join('')}</div>
      <div data-out="chart">${chart(c.chosen.projection, 'p', c.k === 'current' ? null : c.all.current.projection)}</div>
      <h2>Assumptions</h2><div class="grid">${f('Cost inflation per year', 'inflation', { pct: 1, w: 'f4', hint: 'Construction costs can rise faster than general prices' })}${f('Interest on the reserve account', 'interest', { pct: 1, w: 'f4', hint: 'After tax and fees' })}${f('Raise the contribution each year by', 'increase', { pct: 1, w: 'f4', hint: 'Small yearly steps avoid one big one' })}
      ${f('Cushion to keep', 'threshold', { money: 1, w: 'f6', hint: 'Used by "Keep a cushion"' })}${f('Years to become fully funded', 'fullBy', { w: 'f6', hint: 'Used by "Fully fund the reserve", 1 to 29' })}</div>
      <h2>Special assessments</h2><p class="lede">One-time payments from owners, if you are planning any. They count in every option above.</p>
      ${plan.specials.length ? `<div class="sheet comp" style="max-width:900px"><table><thead><tr><th>Reason</th><th>Year</th><th>Total from all homes</th><th></th></tr></thead><tbody>${plan.specials.map((s, i) => `<tr class="c"><td class="t-name" data-l="Reason"><input data-p="specials.${i}.label" value="${esc(s.label)}" aria-label="Reason"></td><td class="t-3" data-l="Year"><input data-num data-p="specials.${i}.year" value="${esc(s.year)}" aria-label="Year"></td><td class="t-3" data-l="Total from all homes"><input data-num data-p="specials.${i}.amount" value="${esc(s.amount)}" aria-label="Total from all homes"></td><td class="t-act"><button class="icon del" data-a="delspecial" data-i="${i}">Remove</button></td></tr>`).join('')}</tbody></table></div>` : ''}
      <div class="row"><button class="btn alt" data-a="addspecial">Add a special assessment</button></div>
      <div data-out="more">${planMore(c)}</div>
      <div class="row"><button class="btn" data-a="go" data-t="report">Continue to the report</button></div>`;
    },
    report() {
      const errs = E.check(plan).filter(x => x.level === 'error');
      if (errs.length) return `<h1>Report</h1><div class="note warn">Fix these before printing:<ul>${errs.map(e => `<li>${esc(e.msg)}</li>`).join('')}</ul></div><button class="btn" data-a="go" data-t="${errs.some(e => e.id === 'units') ? 'assoc' : 'comps'}">Fix it</button>`;
      return `<div class="no-print"><h1>Report</h1><p class="lede">Two documents: the full plan for the board, and a one-page letter for owners. Print either one, or choose "Save as PDF" in the print window.</p>
      <div class="grid">${f('Prepared by', 'preparedBy', { text: 1, w: 'f4' })}${f('Date the property was walked', 'visitDate', { text: 1, type: 'date', w: 'f4' })}${f('Notes for the report', 'notes', { text: 1, area: 1, w: 'f12', hint: 'Bids you received, exclusions, decisions the board made' })}</div>
      <div class="row"><button class="btn" data-a="print">Print or save the full plan</button><button class="btn alt" data-a="letter">Print the owner letter only</button><button class="btn alt" data-a="xlsx">${window.ROOFYEAR_FULL ? 'Export to Excel' : 'Export to Excel (full version)'}</button><button class="btn alt" data-a="csv">Export components as CSV</button></div>${window.ROOFYEAR_FULL ? '' : `<div class="note">These pages print with a "Free version" watermark. The full version prints them clean, exports to Excel and holds any number of components. <a href="${window.ROOFYEAR_HOME}#price" target="_blank" rel="noopener">See the full version, $${window.ROOFYEAR_PRICE} once</a></div>`}</div><div data-out="paper">${report()}</div>`;
    }
  };
  function compRow(c, i) {
    const inp = (k, l, cls, num) => `<input class="${cls}" ${num ? 'data-num inputmode="decimal"' : ''} data-p="components.${i}.${k}" value="${esc(c[k])}" aria-label="${l}, ${esc(c.name || 'new component')}">`;
    return `<tr class="c" data-row="${i}"><td class="t-name" data-l="Component"><span style="display:flex;gap:9px;align-items:center">${swatch(c.cat)}${inp('name', 'Name', 'w-name')}</span></td><td class="t-2" data-l="Quantity">${inp('qty', 'Quantity', 'w-s', 1)}</td><td class="t-2" data-l="Unit">${inp('unit', 'Unit', 'w-u')}</td><td class="t-2" data-l="Cost per unit"><span class="money">${inp('unitCost', 'Cost per unit', 'w-s', 1)}</span></td>
      <td class="n cost t-2" data-l="Cost today" data-c="cost">${usd(E.cost(c))}</td><td class="t-2" data-l="Useful life">${inp('ul', 'Useful life in years', 'w-xs', 1)}</td><td class="t-2" data-l="Years left">${inp('rul', 'Years left', 'w-xs', 1)}</td><td class="t-3" data-l="Next due" data-c="due">${due(c)}</td>
      <td class="t-act"><button class="icon" data-a="more" data-i="${i}" aria-expanded="${open === c.id}">${open === c.id ? 'Close' : 'Details'}</button><button class="icon del" data-a="delcomp" data-i="${i}" aria-label="Remove ${esc(c.name || 'component')}">Remove</button></td></tr>
      ${open === c.id ? `<tr class="more"><td colspan="9"><div class="grid"><label class="f4">Category<select data-p="components.${i}.cat" data-render>${Object.entries(L.CATS).map(([k, v]) => `<option value="${k}" ${c.cat === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      ${f('Where the cost comes from', `components.${i}.source`, { text: 1, w: 'f4', ph: 'Bid from Ace Roofing, March 2026' })}${f('Notes', `components.${i}.note`, { text: 1, w: 'f4' })}<label class="f12" style="display:flex;gap:10px;align-items:center"><input type="checkbox" data-p="components.${i}.oneTime" ${c.oneTime ? 'checked' : ''}>This happens once and does not repeat</label></div></td></tr>` : ''}`;
  }
  function due(c) { const ul = Math.max(1, E.num(c.ul, 1)), r = Math.max(0, E.num(c.rul)), used = Math.min(100, Math.max(0, (ul - r) / ul * 100)); return `${E.num(plan.startYear) + Math.round(r)}<div class="life ${r <= 2 ? 'late' : ''}" title="${Math.round(used)}% of its life used"><i style="width:${used}%"></i></div>`; }
  function issues() {
    const x = E.check(plan), w = x.filter(i => i.level !== 'note'), n = x.filter(i => i.level === 'note').length;
    return (w.length ? `<div class="note warn"><strong>Worth a look</strong><ul>${w.slice(0, 8).map(i => `<li>${esc(i.msg)}</li>`).join('')}</ul></div>` : '') + (n ? `<p class="hint" style="margin-top:12px">${n} ${n === 1 ? 'component has' : 'components have'} no source for the cost. Owners trust a number more when they can see where it came from. Add it under Details.</p>` : '');
  }
  function planRow(k, c) {
    const r = c.all[k], ok = r && r.contribution !== null, per = ok ? E.perHome(plan, r.contribution).average : 0, neg = ok && r.projection.firstNegative;
    return `<label><input type="radio" name="plan" value="${k}" ${c.k === k ? 'checked' : ''} ${!ok && k !== 'custom' ? 'disabled' : ''}><span><b>${PLAN[k][0]}</b><span class="d">${PLAN[k][1]}</span></span>
      <span class="v">${k === 'custom' ? `<span class="money"><input data-num data-p="custom" value="${esc(plan.custom)}" aria-label="Your own yearly contribution"></span>` : ok ? usd(r.contribution) : 'No answer'}<small>in ${plan.startYear}</small></span><span class="v" data-per="${k}">${ok ? usd(per, 2) : ''}<small>${ok ? 'a month per home' : ''}</small></span>
      <span class="d" data-low="${k}">${!ok ? '' : neg ? `<strong class="bad">Runs out in ${neg.year}</strong>` : `Lowest point ${usd(r.projection.low.end)} in ${r.projection.low.year}`}</span></label>`;
  }
  function lenderNote(c) {
    const l = c.lender; if (!l) return '<div class="note">Enter the dues collected per year on the first screen to see how this plan compares with the 15% lender test.</div>';
    const today = E.num(plan.contribution), perHome = (l.target15 - today) / Math.max(1, E.num(plan.units, 1)) / 12;
    return `<div class="note ${l.ok ? '' : 'warn'}"><strong>Lender check: ${p1(l.shareRaised)} of budgeted dues would go to reserves.</strong><br>For loan applications dated on or after January 4, 2027, Fannie Mae and Freddie Mac full reviews of condo projects look for at least 15% of budgeted assessment income (10% before). ${l.ok ? 'This plan is above that line.' : `This plan is below that line. ${usd(Math.ceil(l.target15))} a year would reach it${l.target15 > today && plan.contribution !== '' ? `, which adds ${usd(perHome, 2)} a month per home if dues rise to pay for it` : ''}.`} ${l.raise > 0.5 ? `The figure counts the ${usd(l.raise)} that dues would go up, because next year's budget is larger too. Against today's budget it would look like ${p1(l.share)}.` : ''} Lenders decide with their own review, and this is only one of its tests.</div>`;
  }
  function flowTable(p) { return `<table class="flow"><thead><tr><th>Year</th><th class="n">Start</th><th class="n">Paid in</th><th class="n">Interest</th><th class="n">Spent</th><th class="n">End</th><th class="n">Funded</th><th>Work due</th></tr></thead><tbody>${p.rows.map(r => `<tr><td>${r.year}</td><td class="n">${usd(r.start)}</td><td class="n">${usd(r.contribution + r.special)}</td><td class="n">${usd(r.interest)}</td><td class="n">${usd(r.expense)}</td><td class="n ${r.end < 0 ? 'bad' : ''}">${usd(r.end)}</td><td class="n">${r.percent === null ? '' : r.percent.toFixed(1) + '%'}</td><td>${r.items.map(i => esc(i.name)).join(', ')}</td></tr>`).join('')}</tbody></table>`; }
  function stressTable(c) { return `<table><thead><tr><th>If this happens</th><th>What was changed</th><th>Then the reserve</th></tr></thead><tbody>${E.stress(plan, c.chosen.contribution).map(t => `<tr><td><strong>${esc(t.label)}</strong></td><td>${esc(t.detail)}</td><td>${t.firstNegative ? `<strong class="bad">runs out in ${t.firstNegative.year}</strong>` : `holds, with a low of ${usd(t.low.end)} in ${t.low.year}`}</td></tr>`).join('')}</tbody></table>`; }
  function shares(c) { return c.home.groups.length ? `<div class="sheet" style="max-width:900px;margin-top:14px"><table><thead><tr><th>Type of home</th><th class="n">Homes</th><th class="n">Share each</th><th class="n">Reserve part of dues, per month</th></tr></thead><tbody>${c.home.groups.map(g => `<tr><td>${esc(g.name)}</td><td class="n">${g.count}</td><td class="n">${g.share}%</td><td class="n">${usd(g.monthly, 2)}</td></tr>`).join('')}</tbody></table></div>` : ''; }
  function planMore(c) { return `${shares(c)}${lenderNote(c)}<h2>What could go wrong</h2><p class="lede">The same contribution, tested against four kinds of bad luck.</p><div class="sheet">${stressTable(c)}</div><details><summary>See all 30 years as a table</summary><div class="sheet">${flowTable(c.chosen.projection)}</div></details>`; }

  /* ---------- report ---------- */
  function report() {
    const c = calc(), p = c.chosen.projection, wm = window.ROOFYEAR_FULL ? '' : ' wm', name = esc(plan.name || 'Your association'), y = plan.startYear, cur = c.all.current.projection;
    const date = plan.visitDate ? new Date(plan.visitDate + 'T12:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'not recorded';
    const place = [plan.place, (L.NAMES.find(n => n[0] === plan.state) || [])[1]].filter(Boolean).map(esc).join(', ');
    const units = E.num(plan.units), next = p.rows.slice(0, 10).filter(r => r.items.length), today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const foot = '<p class="foot">Prepared by the board with Roofyear, a planning tool. This is not a professional reserve study, a structural integrity reserve study, or legal, engineering or financial advice.</p>';
    const byCat = Object.keys(L.CATS).map(k => [k, plan.components.filter(x => x.cat === k)]).filter(x => x[1].length);
    const goal = { current: 'keep the contribution the association makes today', baseline: 'keep the reserve balance above zero for 30 years', threshold: `keep the reserve balance at or above ${usd(E.num(plan.threshold))} for 30 years`, full: `reach 100% funded by the start of ${E.num(y) + Math.min(29, Math.max(1, Math.round(E.num(plan.fullBy, 15))))} and stay there`, custom: 'pay in the amount chosen by the board' }[c.k];
    const diff = c.chosen.contribution - E.num(plan.contribution), perDiff = diff / Math.max(1, units) / 12;
    return `<section class="paper${wm}"><h1>${name}</h1><p style="font-size:20px;margin-top:6px">Reserve plan for ${y} to ${E.num(y) + 29}</p><p>${place ? place + '. ' : ''}${units} ${units === 1 ? 'home' : 'homes'}. Printed ${today}.${plan.preparedBy ? ' Prepared by ' + esc(plan.preparedBy) + '.' : ''} Property walked: ${date}.</p>
      <div class="big"><div><b>${p1(c.pf.percent)}</b><span>funded at the start of ${y}</span></div><div><b>${usd(c.chosen.contribution)}</b><span>to pay into reserves in ${y}</span></div><div><b>${usd(c.home.average, 2)}</b><span>average per home, per month</span></div><div><b class="${p.firstNegative ? 'bad' : ''}">${p.firstNegative ? 'Runs out in ' + p.firstNegative.year : usd(p.low.end)}</b><span>${p.firstNegative ? 'with this contribution' : 'lowest balance, in ' + p.low.year}</span></div></div>
      <h2>In plain words</h2><p>The association looks after ${plan.components.length} shared ${plan.components.length === 1 ? 'component' : 'components'} that would cost ${usd(plan.components.reduce((t, x) => t + E.cost(x), 0))} to replace at today's prices. Over the next 30 years, with inflation, the work listed here adds up to ${usd(p.totalExpense)}.</p>
      <p>The funding goal of this plan is to ${goal}. It starts at ${usd(c.chosen.contribution)} in ${y}${plan.increase ? ` and changes by ${p1(plan.increase * 100)} a year` : ''}.${c.k !== 'current' ? (cur.firstNegative ? ` If the association kept paying in ${usd(E.num(plan.contribution))}, the reserve would run out in ${cur.firstNegative.year}.` : ` Paying in ${usd(E.num(plan.contribution))}, as today, would leave a lowest balance of ${usd(cur.low.end)} in ${cur.low.year}.`) : ''}</p>
      ${chart(p, 'r', c.k === 'current' ? null : cur)}${foot}</section>
    <section class="paper${wm}"><h2>What wears out, when, and what it costs</h2><table><thead><tr><th>Component</th><th class="n">Quantity</th><th class="n">Cost per unit</th><th class="n">Cost today</th><th class="n">Useful life</th><th class="n">Years left</th><th class="n">Next due</th></tr></thead><tbody>${byCat.map(([k, a]) => `<tr><td colspan="7"><strong>${L.CATS[k]}</strong></td></tr>` + a.map(x => `<tr><td>${esc(x.name)}${x.oneTime ? ' (once)' : ''}</td><td class="n">${E.num(x.qty).toLocaleString('en-US')} ${esc(x.unit)}</td><td class="n">${usd(E.num(x.unitCost), 2)}</td><td class="n">${usd(E.cost(x))}</td><td class="n">${E.num(x.ul)}</td><td class="n">${E.num(x.rul)}</td><td class="n">${E.num(y) + Math.round(E.num(x.rul))}</td></tr>`).join('')).join('')}</tbody></table>
      <h3>Where the numbers come from</h3><ul>${sources()}</ul>${foot}</section>
    <section class="paper${wm}"><h2>30-year funding plan</h2>${flowTable(p)}${foot}</section>
    <section class="paper${wm}"><h2>What could go wrong</h2><p>The same contribution, tested against other conditions.</p>${stressTable(c)}${c.home.groups.length ? '<h2 style="margin-top:22px">Share per home</h2>' + shares(c) : ''}
      <h2 style="margin-top:22px">How this was worked out</h2><ul><li>Starting reserve balance: ${usd(E.num(plan.startBalance))}, entered by the board. No bank records were checked.</li><li>Costs rise ${p1(plan.inflation * 100)} a year. The reserve account earns ${p1(plan.interest * 100)} a year on the average balance, and nothing when the balance is below zero.</li><li>Each component is replaced when its years left reach zero, then again every useful life${plan.components.some(x => x.oneTime) ? ', except work marked "once"' : ''}.</li><li>Fully funded balance is today's cost × years used ÷ useful life, added up for every component. "Percent funded" is the reserve balance divided by that figure at the start of each fiscal year. On its own it does not say whether the reserve is adequate.</li>${plan.specials.filter(s => E.num(s.amount)).map(s => `<li>Special assessment in ${E.num(s.year)}: ${usd(E.num(s.amount))}${s.label ? ', ' + esc(s.label) : ''}.</li>`).join('')}${c.lender ? `<li>Reserve contribution as a share of budgeted dues: ${p1(c.lender.shareRaised)} of ${usd(c.lender.budget)} a year${c.lender.raise > 0.5 ? `, counting the ${usd(c.lender.raise)} increase this plan needs` : ''}.</li>` : ''}</ul>
      ${plan.notes ? `<h2 style="margin-top:22px">Notes from the board</h2><p style="white-space:pre-line">${esc(plan.notes)}</p>` : ''}
      <h2 style="margin-top:22px">Limits of this plan</h2><p>Useful lives, years left and costs are the board's estimates. Real costs and dates will differ. Update the plan every year and after every large job. Some states and lenders require a study by an independent or licensed professional, and this plan does not meet that requirement.</p>${foot}</section>
    <section class="paper letter${wm}"><h1 style="font-size:27px">To the owners of ${name}</h1><p style="margin-top:12px">${today}</p><p>The association shares the cost of things that wear out: ${esc(listNames())}. This letter explains what is coming and how the board proposes to pay for it.</p>
      <div class="big"><div><b>${usd(E.num(plan.startBalance))}</b><span>in reserves at the start of ${y}</span></div><div><b>${usd(p.rows.slice(0, 10).reduce((t, r) => t + r.expense, 0))}</b><span>of work expected by ${E.num(y) + 9}</span></div></div>
      <h2>What is coming</h2><table><thead><tr><th>Year</th><th>Work</th><th class="n">Expected cost</th></tr></thead><tbody>${next.map(r => `<tr><td>${r.year}</td><td>${r.items.map(i => esc(i.name)).join(', ')}</td><td class="n">${usd(r.expense)}</td></tr>`).join('') || '<tr><td colspan="3">No large jobs expected in the next 10 years.</td></tr>'}</tbody></table>
      <h2 style="margin-top:20px">What it means for dues</h2><p>The plan puts ${usd(c.chosen.contribution)} into reserves in ${y}, an average of ${usd(c.home.average, 2)} a month per home. ${Math.abs(perDiff) < 0.005 ? 'That is the same as today.' : diff > 0 ? `That is ${usd(perDiff, 2)} a month more than today.` : `That is ${usd(-perDiff, 2)} a month less than today.`}${c.home.groups.length ? ' The amount for each home depends on its share.' : ''}</p>
      ${c.k !== 'current' && cur.firstNegative ? `<p>If nothing changes, the reserve runs out in ${cur.firstNegative.year}. From then on, the association would have to ask for special assessments, borrow, or postpone repairs.</p>` : ''}<p>Costs and dates are estimates and will be updated every year. The full plan, with every assumption, is available from the board.</p><p style="margin-top:26px">${esc(plan.preparedBy || 'The board')}</p>${foot}</section>`;
  }
  function sources() {
    const by = new Map(); plan.components.forEach(x => { const k = x.source || 'No source recorded'; by.set(k, (by.get(k) || []).concat(x.name)); });
    return [...by].map(([k, n]) => `<li><strong>${esc(k)}</strong><br>${n.map(esc).join('; ')}</li>`).join('') + plan.components.filter(x => x.note).map(x => `<li>${esc(x.name)}: ${esc(x.note)}</li>`).join('');
  }
  function listNames() { const n = [...plan.components].sort((a, b) => E.cost(b) - E.cost(a)).slice(0, 4).map(x => x.name); return n.length > 1 ? n.slice(0, -1).join('; ') + '; and ' + n[n.length - 1] : n[0] || 'shared property'; }

  /* ---------- shell ---------- */
  function start() {
    document.body.innerHTML = `<header class="top"><span class="logo">Roofyear</span></header><main class="start"><h1>Work out what your association should be saving</h1><p class="lede" style="font-size:18px">List what wears out, see 30 years of costs, and choose a contribution you can explain to owners. Everything stays on this device.</p>
      <div class="opts"><button data-a="new"><b>Start a new plan</b><span>Have your budget and reserve balance at hand.</span></button><button data-a="sample"><b>Look around with a made-up example</b><span>Juniper Court, 24 townhomes, already filled in.</span></button><button data-a="open"><b>Open a saved plan</b><span>A .json file you saved from Roofyear.</span></button></div>
      <p class="hint">Roofyear is a planning tool. It does not replace a study by a reserve professional where your state, your documents or a lender requires one.</p></main><input type="file" id="file" accept=".json,application/json" hidden>`;
  }
  function render(focus) {
    if (!plan) return start();
    const y = scrollY, c = calc();
    document.body.innerHTML = `<header class="top"><span class="logo">Roofyear</span><span class="who">${esc(plan.name || 'New plan')}${plan.sample ? ' (made-up example)' : ''}</span><span class="state"></span><button class="btn" data-a="save">Save file</button><button class="btn" data-a="open">Open</button><button class="btn" data-a="restart">New plan</button>
      </header>${window.ROOFYEAR_FULL ? '' : `<aside class="free" aria-label="Free version">Free version: up to ${FREE_MAX} components and a watermark on printed pages. <a href="${window.ROOFYEAR_HOME}#price" target="_blank" rel="noopener">See the full version</a></aside>`}
      <nav aria-label="Steps"><div class="tabs" role="tablist">${TABS.map(t => `<button role="tab" id="t-${t[0]}" aria-controls="view" aria-selected="${tab === t[0]}" tabindex="${tab === t[0] ? 0 : -1}" data-a="go" data-t="${t[0]}">${t[1]}</button>`).join('')}</div></nav>
      <main><div id="view" role="tabpanel" aria-labelledby="t-${tab}">${tab === 'comps' || tab === 'plan' ? `<div data-out="facts">${tab === 'comps' ? facts(c) : ''}</div>` : ''}${views[tab]()}</div></main><input type="file" id="file" accept=".json,application/json" hidden>`;
    store(); wire(); scrollTo(0, y);
    if (focus) { const el = $(focus); if (el) { el.focus({ preventScroll: true }); if (el.select) el.select(); } }
  }
  function wire() { const c = $('main [data-chart]'); if (c) { const k = calc(); wireChart(c, k.chosen.projection); } }

  /* Recalculate what is on screen without touching the field being typed in. */
  function refresh(path) {
    store(); const c = calc(), set = (k, h) => { const e = $(`[data-out="${k}"]`); if (e) e.innerHTML = h; };
    const w = $('.who'); if (w) w.textContent = (plan.name || 'New plan') + (plan.sample ? ' (made-up example)' : '');
    if (tab === 'comps') { const m = /^components\.(\d+)\./.exec(path); if (m) { const x = plan.components[m[1]], r = $(`[data-row="${m[1]}"]`); $('[data-c=cost]', r).textContent = usd(E.cost(x)); $('[data-c=due]', r).innerHTML = due(x); } set('total', usd(plan.components.reduce((t, x) => t + E.cost(x), 0))); set('facts', facts(c)); set('issues', issues()); }
    if (tab === 'plan') {
      for (const k of Object.keys(PLAN)) { const t = document.createElement('div'); t.innerHTML = planRow(k, c); const row = $(`input[name=plan][value=${k}]`).closest('label'); $(`[data-per=${k}]`, row).innerHTML = $(`[data-per=${k}]`, t).innerHTML; $(`[data-low=${k}]`, row).innerHTML = $(`[data-low=${k}]`, t).innerHTML; if (k !== 'custom') $('.v', row).innerHTML = $('.v', t).innerHTML; $('input[type=radio]', row).checked = c.k === k; }
      set('chart', chart(c.chosen.projection, 'p', c.k === 'current' ? null : c.all.current.projection)); set('more', planMore(c)); wire();
    }
    if (tab === 'report') { set('paper', report()); wire(); }
  }

  /* ---------- events ---------- */
  function setPath(el) {
    const keys = el.dataset.p.split('.'), last = keys.pop(), o = keys.reduce((a, k) => a[k], plan); let v = el.type === 'checkbox' ? el.checked : el.value;
    if ('num' in el.dataset) { const s = String(v).trim(); v = s === '' ? '' : E.num(s, NaN); const bad = Number.isNaN(v) || v < 0 && last !== 'startBalance' && last !== 'increase' && last !== 'inflation'; el.setAttribute('aria-invalid', bad); el.style.borderColor = bad ? 'var(--brick)' : ''; if (bad) return false; if ('pct' in el.dataset) v = Math.min(50, E.num(v)) / 100; }
    o[last] = v; if (last === 'custom') plan.plan = v === '' ? 'threshold' : 'custom'; return true;
  }
  document.addEventListener('input', e => { const el = e.target; if (el.id === 'q') return filterPick(el.value); if (!el.dataset || !el.dataset.p || !plan) return; if (plan.sample && /^(name|units|startBalance)$/.test(el.dataset.p)) plan.sample = false; if (setPath(el) && !('render' in el.dataset)) refresh(el.dataset.p); });
  document.addEventListener('change', e => {
    const el = e.target;
    if (el.name === 'plan') { plan.plan = el.value; if (el.value === 'custom') { if (plan.custom === '') plan.custom = E.num(plan.contribution); render('[data-p=custom]'); } else render(`input[name=plan][value=${el.value}]`); }
    else if (el.dataset && 'render' in el.dataset) render(`[data-p="${el.dataset.p}"]`);
    else if (el.id === 'file' && el.files[0]) openFile(el.files[0]);
    else if (el.getAttribute && el.getAttribute('aria-invalid') === 'true') toast('Use a number, for example 1250 or 1,250.50.');
  });
  document.addEventListener('keydown', e => { if (e.target.getAttribute && e.target.getAttribute('role') === 'tab' && /Arrow(Left|Right)/.test(e.key)) { const i = TABS.findIndex(t => t[0] === e.target.dataset.t), n = (i + (e.key === 'ArrowRight' ? 1 : 3)) % 4; tab = TABS[n][0]; render('#t-' + tab); } });
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) act[b.dataset.a](b); });
  function openFile(file) {
    const r = new FileReader(); r.onload = () => { const old = plan; try { const d = clean(JSON.parse(r.result)); plan = d; tab = 'comps'; render(); toast('Plan opened.', old ? () => { plan = old; render(); } : null); } catch (x) { plan = old; render(); toast('That file is not a Roofyear plan. Choose a .json file you saved from Roofyear.'); } $('#file').value = ''; }; r.readAsText(file);
  }
  const upsell = (title, text) => dialog(`<h2>${title}</h2><p style="margin:8px 0 18px">${text}</p><div class="row"><a class="btn" href="${window.ROOFYEAR_HOME}#price" target="_blank" rel="noopener">See the full version</a><button class="btn alt" data-a="closedlg">Keep using the free one</button></div>`);
  const room = n => { if (window.ROOFYEAR_FULL || plan.components.length + n <= FREE_MAX) return true; upsell(`The free version holds ${FREE_MAX} components`, `You have ${plan.components.length}${n > 1 ? ` and picked ${n} more` : ''}. The full version has no limit, prints without the watermark and exports to Excel. Save this plan as a file and it opens there exactly as it is.`); return false; };
  function dialog(html) { const d = document.createElement('dialog'); d.innerHTML = `<div class="in">${html}</div>`; document.body.append(d); d.addEventListener('close', () => d.remove()); d.showModal(); return d; }
  function filterPick(q) { q = q.toLowerCase(); $$('.pick label').forEach(l => { l.hidden = !l.textContent.toLowerCase().includes(q); l.style.display = l.hidden ? 'none' : ''; }); $$('.pick section').forEach(s => { s.style.display = $$('label', s).some(l => !l.hidden) ? '' : 'none'; }); const any = $$('.pick label').some(l => !l.hidden); $('#none').hidden = any; }
  /* Rows copied from Excel or Sheets: tabs or commas, with or without a heading row. */
  function parseRows(t) {
    const split = l => { if (l.includes('\t')) return l.split('\t'); const o = []; let c = '', q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === ',' && !q) { o.push(c); c = ''; } else c += ch; } o.push(c); return o; };
    const rows = t.split(/\r?\n/).filter(l => l.trim()).map(l => split(l).map(s => s.trim())), out = [], bad = []; if (!rows.length) return { out, bad };
    let map = { name: 0, qty: 1, unit: 2, unitCost: 3, ul: 4, rul: 5 }; const h = rows[0].map(s => s.toLowerCase());
    if (h.some(s => /life|remaining|years left|unit cost|component/.test(s)) && !h.slice(1).some(s => /^\$?\d/.test(s))) {
      const find = re => h.findIndex(s => re.test(s)); map = { name: find(/component|name|item|description/), qty: find(/^(qty|quantity)/), unit: find(/^unit(s)?$|measure/), unitCost: find(/unit cost|cost per|price|current cost|replacement cost|^cost/), ul: find(/useful life|^life|^ul$/), rul: find(/remaining|left|^rul$/) }; rows.shift(); if (map.name < 0) map.name = 0;
    }
    for (const r of rows) { const g = k => map[k] >= 0 && r[map[k]] !== undefined ? r[map[k]] : ''; const ul = E.num(g('ul'), NaN), uc = E.num(g('unitCost'), NaN); if (!g('name') || !(ul >= 1) || Number.isNaN(uc)) { bad.push(r.join(' ').slice(0, 60)); continue; }
      const n = g('name').toLowerCase(), cat = /roof|gutter|shingle/.test(n) ? 'roof' : /asphalt|paving|seal|sidewalk|concrete|parking|road/.test(n) ? 'paving' : /paint/.test(n) ? 'paint' : /fence|gate/.test(n) ? 'fence' : /pool|spa/.test(n) ? 'pool' : /elevator|hvac|boiler|alarm|heater|camera/.test(n) ? 'systems' : /sign|light|mail|play|irrig|landscap|pond|wall/.test(n) ? 'grounds' : 'building';
      out.push({ id: uid(), name: g('name'), cat, qty: g('qty') === '' ? 1 : E.num(g('qty'), 1), unit: g('unit') || 'each', unitCost: uc, ul: Math.round(ul), rul: Math.max(0, Math.round(E.num(g('rul'), ul))), oneTime: false, source: '', note: '' }); }
    return { out, bad };
  }
  const drop = (list, i, what) => { const a = plan[list], x = a.splice(i, 1)[0]; render(); toast(`${what} removed.`, () => { a.splice(i, 0, x); render(); }); };
  const act = {
    go(b) { tab = b.dataset.t; render(b.getAttribute('role') === 'tab' ? '#t-' + tab : null); scrollTo(0, 0); },
    new() { plan = blank(); tab = 'assoc'; render('[data-p=name]'); }, sample() { plan = clean(L.sample()); tab = 'plan'; render(); scrollTo(0, 0); }, open() { $('#file').click(); },
    restart() { const old = plan; plan = null; try { localStorage.removeItem(KEY); } catch (e) { /* storage may be blocked */ } render(); toast('Plan closed.', () => { plan = old; render(); }); },
    save() { download(slug() + '.roofyear.json', JSON.stringify(plan, null, 1), 'application/json'); toast('Saved to your downloads. Keep it with the association\'s records.'); },
    addcomp() { if (!room(1)) return; plan.components.push({ id: uid(), name: '', cat: 'building', qty: 1, unit: 'each', unitCost: '', ul: 10, rul: 5, oneTime: false, source: '', note: '' }); render(`[data-p="components.${plan.components.length - 1}.name"]`); $(`[data-row="${plan.components.length - 1}"]`).scrollIntoView({ block: 'center' }); },
    delcomp(b) { const i = +b.dataset.i; drop('components', i, plan.components[i].name || 'Component'); }, more(b) { const c = plan.components[b.dataset.i]; open = open === c.id ? null : c.id; render(`[data-a=more][data-i="${b.dataset.i}"]`); },
    addgroup() { plan.groups.push({ id: uid(), name: '', count: '', share: '' }); render(`[data-p="groups.${plan.groups.length - 1}.name"]`); }, delgroup(b) { drop('groups', +b.dataset.i, 'Type of home'); },
    addspecial() { plan.specials.push({ id: uid(), label: '', year: plan.startYear, amount: '' }); render(`[data-p="specials.${plan.specials.length - 1}.label"]`); }, delspecial(b) { drop('specials', +b.dataset.i, 'Special assessment'); },
    closedlg(b) { b.closest('dialog').close(); },
    library() {
      const d = dialog(`<h2>Pick from the library</h2><p class="hint">Costs and lives are starting points taken from ranges published in 2026. Replace them with a local bid when you have one. A blank cost means we found no published figure.</p><input id="q" type="search" placeholder="Search, for example fence" aria-label="Search the library" style="margin-top:12px"><div class="pick">${Object.entries(L.CATS).map(([k, v]) => `<section><h3>${v}</h3>${L.LIB.map((x, i) => x.cat === k ? `<label><input type="checkbox" value="${i}"><span>${esc(x.name)}</span><small>${x.costRange ? esc(x.costRange) + ' per ' + x.unit : 'get a bid'}${x.lifeRange ? ', ' + x.lifeRange + ' years' : ''}</small></label>` : '').join('')}</section>`).join('')}<p id="none" hidden>Nothing matches. Close this and add a blank row instead.</p></div><div class="row" style="margin-bottom:0"><button class="btn" id="addpick">Add selected</button><button class="btn alt" data-a="closedlg">Cancel</button></div>`);
      $('#addpick', d).onclick = () => { const ids = $$('.pick input:checked', d).map(x => +x.value); if (!ids.length) return toast('Tick at least one component.'); d.close(); if (!room(ids.length)) return; ids.forEach(i => { const x = L.LIB[i]; plan.components.push({ id: uid(), name: x.name, cat: x.cat, qty: 1, unit: x.unit, unitCost: x.unitCost === null ? '' : x.unitCost, ul: x.ul, rul: Math.round(x.ul / 2), oneTime: false, source: x.source, note: '' }); }); render(`[data-p="components.${plan.components.length - ids.length}.qty"]`); toast(`${ids.length} added. Now set the quantity and years left for each one.`); };
      $('#q', d).focus();
    },
    paste() {
      const d = dialog(`<h2>Paste from a spreadsheet</h2><p class="hint">Copy these columns from Excel or Google Sheets, in this order: component, quantity, unit, cost per unit, useful life, years left. If the first row has headings, the order does not matter.</p><textarea id="tsv" rows="9" style="margin-top:12px" aria-label="Rows to paste"></textarea><div class="row" style="margin-bottom:0"><button class="btn" id="addrows">Add rows</button><button class="btn alt" data-a="closedlg">Cancel</button></div>`);
      $('#addrows', d).onclick = () => { const r = parseRows($('#tsv', d).value); if (!r.out.length) return toast('No rows could be read. Each one needs a name, a cost and a useful life.'); d.close(); if (!room(r.out.length)) return; plan.components.push(...r.out); render(); toast(`${r.out.length} added.${r.bad.length ? ` ${r.bad.length} skipped because the name, cost or life was missing: ${r.bad.slice(0, 2).join('; ')}` : ''}`); };
      $('#tsv', d).focus();
    },
    print() { document.body.dataset.print = 'all'; const t = document.title; document.title = slug() + '-reserve-plan'; print(); document.title = t; }, letter() { document.body.dataset.print = 'letter'; const t = document.title; document.title = slug() + '-owner-letter'; print(); document.title = t; },
    csv() { const q = s => { s = String(s === null || s === undefined ? '' : s); if (/^[=+@\t]|^-\D/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }; download(slug() + '-components.csv', '\ufeff' + [['Component', 'Category', 'Quantity', 'Unit', 'Unit cost', 'Useful life', 'Years left', 'One time', 'Source', 'Notes'], ...plan.components.map(c => [c.name, L.CATS[c.cat], c.qty, c.unit, c.unitCost, c.ul, c.rul, c.oneTime ? 'yes' : '', c.source, c.note])].map(r => r.map(q).join(',')).join('\r\n'), 'text/csv'); toast('Components exported.'); },
    async xlsx() {
      if (!window.RoofXlsx) return upsell('Excel export is in the full version', 'It writes a workbook with live formulas: change a cost or a rate in Excel and the 30 years recalculate.');
      const c = calc();
      try { download(slug() + '-reserve-plan.xlsx', await RoofXlsx.workbook(plan, E, L, { first: c.chosen.contribution, goal: PLAN[c.k][0] }), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); toast('Excel workbook saved to your downloads.'); } catch (e) { toast('The workbook could not be made. Save the plan as a file, reload the page and try again.'); }
    },
    nextyear() {
      const y = Math.round(E.num(plan.startYear)) + 1;
      if (!window.ROOFYEAR_FULL) return upsell('Next year\'s update is in the full version', 'It moves the whole plan on by one year: every component gets a year older, finished jobs start their next life, costs rise with your inflation rate and the balance carries over.');
      const c = calc(), old = plan, next = E.rollForward(plan, c.chosen.contribution);
      const d = dialog(`<h2>Start the ${y} plan</h2><p style="margin:8px 0 10px">Save this year's plan as a file first, so the association keeps it.</p><ul style="margin:0 0 16px;padding-left:20px"><li>Every component gets one year older. Jobs due in ${y - 1} count as done.</li><li>Costs go up by ${p1(plan.inflation * 100)}. Replace them where you have a new bid.</li><li>The starting balance becomes ${usd(next.startBalance)}, the projected one. Check it against the bank statement.</li><li>Today's contribution becomes ${usd(next.contribution)}, the amount in this plan.</li></ul><div class="row" style="margin-bottom:0"><button class="btn alt" data-a="save">Save the ${y - 1} plan</button><button class="btn" id="roll">Start the ${y} plan</button><button class="btn alt" data-a="closedlg">Cancel</button></div>`);
      $('#roll', d).onclick = () => { d.close(); plan = clean(next); render(); scrollTo(0, 0); toast(`This is now the ${y} plan.`, () => { plan = old; render(); }); };
    }
  };
  if (window.ROOFYEAR_TEST) window.ROOFYEAR_TEST.parseRows = parseRows;
  let wasNarrow = narrow(); addEventListener('resize', () => { if (plan && narrow() !== wasNarrow) { wasNarrow = narrow(); render(); } });
  load(); if (!plan && location.hash === '#example') { plan = clean(L.sample()); tab = 'plan'; } render();
})();
