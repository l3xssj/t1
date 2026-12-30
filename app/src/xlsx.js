/* Roofyear Excel export. Writes a workbook whose formulas repeat the engine's method. No dependencies, no DOM.
   Works in the browser and in Node. */
(function (root) {
  'use strict';
  const esc = s => String(s === null || s === undefined ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const col = n => { let s = ''; for (n++; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s; return s; };
  const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', PKG = 'http://schemas.openxmlformats.org/package/2006/relationships';

  /* ---------- styles: each named look becomes one cell format ---------- */
  const FMT = { usd: [164, '"$"#,##0;[Red]\\-"$"#,##0'], usd2: [165, '"$"#,##0.00;[Red]\\-"$"#,##0.00'], pct: [166, '0.0%'], int: [1], num: [4] };
  const FONT = ['<font><sz val="11"/><color rgb="FF17252B"/><name val="Arial"/><family val="2"/></font>', '<font><b/><sz val="11"/><color rgb="FF17252B"/><name val="Arial"/><family val="2"/></font>', '<font><b/><sz val="18"/><color rgb="FF00664F"/><name val="Arial"/><family val="2"/></font>', '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/><family val="2"/></font>', '<font><sz val="10"/><color rgb="FF4D5F67"/><name val="Arial"/><family val="2"/></font>', '<font><b/><sz val="14"/><color rgb="FF17252B"/><name val="Arial"/><family val="2"/></font>'];
  const FILL = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>', ...['FF00664F', 'FFFFF6D6', 'FFDFEAF0'].map(c => `<fill><patternFill patternType="solid"><fgColor rgb="${c}"/><bgColor indexed="64"/></patternFill></fill>`)];
  const LOOK = { text: {}, bold: { font: 1 }, title: { font: 2 }, soft: { font: 4 }, wrap: { wrap: 1 }, h2: { font: 5 }, head: { font: 3, fill: 2, wrap: 1 }, headN: { font: 3, fill: 2, wrap: 1, align: 'right' }, year: { font: 3, fill: 2, fmt: 'int', align: 'right' }, plainYear: { fmt: 'int', align: 'left' },
    in: { fill: 3, line: 1 }, inInt: { fill: 3, line: 1, fmt: 'int' }, inNum: { fill: 3, line: 1, fmt: 'num' }, inUsd: { fill: 3, line: 1, fmt: 'usd' }, inUsd2: { fill: 3, line: 1, fmt: 'usd2' }, inPct: { fill: 3, line: 1, fmt: 'pct' },
    usd: { fmt: 'usd' }, usd2: { fmt: 'usd2' }, pct: { fmt: 'pct' }, int: { fmt: 'int' }, big: { font: 5, fmt: 'usd', align: 'left' }, big2: { font: 5, fmt: 'usd2', align: 'left' }, bigPct: { font: 5, fmt: 'pct', align: 'left' }, bigInt: { font: 5, fmt: 'int', align: 'left' }, sum: { font: 1, fill: 4, fmt: 'usd' }, sumT: { font: 1, fill: 4 } };
  const KEYS = Object.keys(LOOK), S = Object.fromEntries(KEYS.map((k, i) => [k, i]));
  const styles = () => `${HEAD}<styleSheet xmlns="${NS}"><numFmts count="3">${Object.values(FMT).filter(f => f[1]).map(f => `<numFmt numFmtId="${f[0]}" formatCode="${esc(f[1])}"/>`).join('')}</numFmts><fonts count="${FONT.length}">${FONT.join('')}</fonts><fills count="${FILL.length}">${FILL.join('')}</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FFC3D0D6"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${KEYS.length}">${KEYS.map(k => { const l = LOOK[k], a = l.wrap || l.align; return `<xf numFmtId="${l.fmt ? FMT[l.fmt][0] : 0}" fontId="${l.font || 0}" fillId="${l.fill || 0}" borderId="${l.line || 0}" xfId="0"${l.fmt ? ' applyNumberFormat="1"' : ''}${l.font ? ' applyFont="1"' : ''}${l.fill ? ' applyFill="1"' : ''}${l.line ? ' applyBorder="1"' : ''}${a ? ` applyAlignment="1"><alignment${l.align ? ` horizontal="${l.align}"` : ''}${l.wrap ? ' vertical="top" wrapText="1"' : ''}/></xf>` : '/>'}`; }).join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

  /* ---------- one sheet ---------- */
  function sheet(cache) {
    const rows = new Map();
    const put = (r, c, x) => { if (!rows.has(r)) rows.set(r, new Map()); rows.get(r).set(c, x); };
    const api = {
      text: (r, c, v, s) => put(r, c, v === '' || v === null || v === undefined ? `<c r="${col(c)}${r}" s="${S[s || 'text']}"/>` : `<c r="${col(c)}${r}" s="${S[s || 'text']}" t="inlineStr"><is><t${/^\s|\s$/.test(v) ? ' xml:space="preserve"' : ''}>${esc(v)}</t></is></c>`),
      num: (r, c, v, s) => put(r, c, v === '' || !Number.isFinite(v) ? `<c r="${col(c)}${r}" s="${S[s]}"/>` : `<c r="${col(c)}${r}" s="${S[s]}"><v>${v}</v></c>`),
      calc: (r, c, f, v, s) => put(r, c, `<c r="${col(c)}${r}" s="${S[s]}"${cache && typeof v === 'string' ? ' t="str"' : ''}><f>${esc(f)}</f>${cache && v !== undefined ? `<v>${esc(v)}</v>` : ''}</c>`),
      xml: o => `${HEAD}<worksheet xmlns="${NS}" xmlns:r="${REL}"><sheetPr><tabColor rgb="${o.tab}"/><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0" workbookViewId="0"${o.first ? ' tabSelected="1"' : ''}>${o.freeze ? `<pane${o.freeze[0] ? ` xSplit="${o.freeze[0]}"` : ''} ySplit="${o.freeze[1]}" topLeftCell="${col(o.freeze[0])}${o.freeze[1] + 1}" activePane="${o.freeze[0] ? 'bottomRight' : 'bottomLeft'}" state="frozen"/>` : ''}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${o.widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${[...rows].sort((a, b) => a[0] - b[0]).map(([r, cs]) => `<row r="${r}"${o.high && o.high[r] ? ` ht="${o.high[r]}" customHeight="1"` : ''}>${[...cs].sort((a, b) => a[0] - b[0]).map(x => x[1]).join('')}</row>`).join('')}</sheetData>${o.merge ? `<mergeCells count="${o.merge.length}">${o.merge.map(m => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` : ''}${o.once ? `<dataValidations count="1"><dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="${o.once}"><formula1>"yes"</formula1></dataValidation></dataValidations>` : ''}<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup orientation="${o.portrait ? 'portrait' : 'landscape'}" fitToHeight="0"/><headerFooter><oddFooter>&amp;L&amp;A&amp;RPage &amp;P of &amp;N</oddFooter></headerFooter>${o.drawing ? '<drawing r:id="rId1"/>' : ''}</worksheet>`
    };
    return api;
  }

  function chart(rows) {
    const font = '<a:defRPr sz="900"><a:solidFill><a:srgbClr val="4D5F67"/></a:solidFill></a:defRPr>', tx = `<c:txPr><a:bodyPr/><a:p><a:pPr>${font}</a:pPr><a:endParaRPr lang="en-US"/></a:p></c:txPr>`;
    const ref = (c, fmt, k) => `<c:numRef><c:f>'Funding plan'!$${c}$5:$${c}$34</c:f><c:numCache><c:formatCode>${fmt}</c:formatCode><c:ptCount val="30"/>${rows.map((r, i) => `<c:pt idx="${i}"><c:v>${r[k]}</c:v></c:pt>`).join('')}</c:numCache></c:numRef>`;
    const usd = '&quot;$&quot;#,##0';
    return `${HEAD}<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="${REL}"><c:roundedCorners val="0"/><c:chart><c:title><c:tx><c:rich><a:bodyPr/><a:p><a:pPr><a:defRPr sz="1200" b="1"/></a:pPr><a:r><a:rPr lang="en-US" sz="1200" b="1"/><a:t>Reserve balance at the end of each year</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title><c:autoTitleDeleted val="0"/><c:plotArea><c:layout/><c:lineChart><c:grouping val="standard"/><c:varyColors val="0"/><c:ser><c:idx val="0"/><c:order val="0"/><c:tx><c:strRef><c:f>'Funding plan'!$G$4</c:f><c:strCache><c:ptCount val="1"/><c:pt idx="0"><c:v>End balance</c:v></c:pt></c:strCache></c:strRef></c:tx><c:spPr><a:ln w="31750" cap="rnd"><a:solidFill><a:srgbClr val="00664F"/></a:solidFill><a:round/></a:ln></c:spPr><c:marker><c:symbol val="none"/></c:marker><c:cat>${ref('A', 'General', 'year')}</c:cat><c:val>${ref('G', usd, 'end')}</c:val><c:smooth val="0"/></c:ser><c:marker val="1"/><c:axId val="111111111"/><c:axId val="222222222"/></c:lineChart><c:catAx><c:axId val="111111111"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="b"/><c:numFmt formatCode="General" sourceLinked="0"/><c:majorTickMark val="out"/><c:minorTickMark val="none"/><c:tickLblPos val="low"/>${tx}<c:crossAx val="222222222"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/><c:tickLblSkip val="5"/><c:noMultiLvlLbl val="0"/></c:catAx><c:valAx><c:axId val="222222222"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="l"/><c:majorGridlines><c:spPr><a:ln w="6350"><a:solidFill><a:srgbClr val="DBE4E8"/></a:solidFill></a:ln></c:spPr></c:majorGridlines><c:numFmt formatCode="${usd}" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/>${tx}<c:crossAx val="111111111"/><c:crosses val="autoZero"/><c:crossBetween val="between"/></c:valAx></c:plotArea><c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart></c:chartSpace>`;
  }
  const drawing = `${HEAD}<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><xdr:twoCellAnchor><xdr:from><xdr:col>0</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>11</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>3</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>31</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to><xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="2" name="Reserve balance" descr="Line chart of the reserve balance at the end of each of the 30 years"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="${REL}" r:id="rId1"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor></xdr:wsDr>`;

  /* ---------- zip ---------- */
  const TABLE = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = b => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = TABLE[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  async function deflate(b) { try { return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); } catch (e) { return null; } }
  async function zip(files) {
    const enc = new TextEncoder(), parts = [], dir = []; let at = 0;
    const rec = (sig, a) => { const v = new DataView(new ArrayBuffer(4 + a.reduce((t, x) => t + x[0], 0))); v.setUint32(0, sig, true); let o = 4; for (const [n, x] of a) { n === 2 ? v.setUint16(o, x, true) : v.setUint32(o, x, true); o += n; } return new Uint8Array(v.buffer); };
    for (const [name, text] of files) {
      const n = enc.encode(name), raw = enc.encode(text), small = await deflate(raw), data = small || raw, m = small ? 8 : 0, k = crc(raw), common = [[2, 20], [2, 0], [2, m], [2, 0], [2, 0x21], [4, k], [4, data.length], [4, raw.length], [2, n.length], [2, 0]];
      parts.push(rec(0x04034b50, common), n, data);
      dir.push(rec(0x02014b50, [[2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]]), n); at += 30 + n.length + data.length;
    }
    const size = dir.reduce((t, x) => t + x.length, 0), all = [...parts, ...dir, rec(0x06054b50, [[2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, at], [2, 0]])];
    const out = new Uint8Array(all.reduce((t, x) => t + x.length, 0)); let o = 0; for (const p of all) { out.set(p, o); o += p.length; } return out;
  }

  /* opts: first = contribution in the first year, goal = name of the funding plan, cache = write results next to formulas */
  async function workbook(plan, E, L, opts) {
    const cache = opts.cache !== false, first = opts.first, n = E.num, Y = E.YEARS, p = E.project(plan, first), sch = E.schedule(plan), y0 = Math.round(n(plan.startYear));
    const cs = plan.components.map(c => ({ name: c.name, cat: (L.CATS[c.cat] || ''), qty: Math.max(0, n(c.qty, 1)), unit: c.unit, uc: Math.max(0, n(c.unitCost)), ul: Math.max(1, Math.round(n(c.ul, 1))), rul: Math.max(0, Math.round(n(c.rul))), once: !!c.oneTime, source: c.source, note: c.note, raw: c }));
    const N = Math.max(40, cs.length + 20), R0 = 5, R1 = R0 + N - 1, names = {};
    const specials = (plan.specials || []).filter(s => n(s.amount)), groups = E.perHome(plan, first).groups;

    /* Assumptions */
    const A = sheet(cache); let r = 1;
    A.text(1, 0, 'Assumptions', 'title'); A.text(2, 0, 'Yellow cells are yours to change. Everything else in the workbook follows.', 'soft');
    r = 4; const input = (label, v, s, name, hint) => { A.text(r, 0, label); if (s === 'in') A.text(r, 1, v, s); else A.num(r, 1, v, s); A.text(r, 2, hint || '', 'soft'); if (name) names[name] = `Assumptions!$B$${r}`; r++; };
    input('Association', plan.name || 'Your association', 'in', 'Association');
    input('First fiscal year', y0, 'inInt', 'StartYear');
    input('Homes that share the cost', Math.max(1, Math.round(n(plan.units, 1))), 'inInt', 'Homes');
    input('Reserve balance when that year starts', n(plan.startBalance), 'inUsd', 'StartBalance', 'Entered by the board. No bank records were checked.');
    input('Dues collected per year', n(plan.budget) || '', 'inUsd', 'DuesBudget', 'All homes together, from the budget');
    input('Paid into reserves today, per year', plan.contribution === '' ? '' : n(plan.contribution), 'inUsd', 'TodayContribution');
    input('Reserve contribution in the first year', first, 'inUsd', 'FirstContribution', `Worked out in Roofyear for this goal: ${opts.goal}. If you change other cells, this number does not solve itself again.`);
    input('Raise the contribution each year by', n(plan.increase), 'inPct', 'Increase');
    input('Interest on the reserve account', n(plan.interest), 'inPct', 'Interest', 'After tax and fees');
    input('Cost inflation per year', n(plan.inflation), 'inPct', 'Inflation');
    r++; A.text(r, 0, 'Special assessments', 'h2'); r++; A.text(r, 0, 'Reason', 'head'); A.text(r, 1, 'Year', 'headN'); A.text(r, 2, 'Total from all homes', 'headN'); r++;
    const s0 = r; for (let i = 0; i < Math.max(6, specials.length + 3); i++, r++) { const s = specials[i]; A.text(r, 0, s ? s.label : '', 'in'); A.num(r, 1, s ? Math.round(n(s.year)) : '', 'inInt'); A.num(r, 2, s ? n(s.amount) : '', 'inUsd'); } const s1 = r - 1;
    if (groups.length) { r++; A.text(r, 0, 'Homes that pay different shares', 'h2'); r++; ['Type of home', 'Homes', 'Share of one home', 'Reserve part of dues, per month'].forEach((h, i) => A.text(r, i, h, i ? 'headN' : 'head')); r++; for (const g of groups) { A.text(r, 0, g.name, 'in'); A.num(r, 1, g.count, 'inInt'); A.num(r, 2, g.share / 100, 'inPct'); A.calc(r, 3, `FirstContribution*C${r}/12`, g.monthly, 'usd2'); r++; } }

    /* Components */
    const C = sheet(cache); C.text(1, 0, 'Components', 'title'); C.text(2, 0, `Years left: 0 means the job is due in the first year. There are ${N - cs.length} spare rows for things you add.`, 'soft');
    ['Component', 'Category', 'Quantity', 'Unit', 'Cost per unit', 'Cost today', 'Useful life', 'Years left', 'Once only', 'Next due', 'Worn away today', 'Where the cost comes from', 'Notes'].forEach((h, i) => C.text(4, i, h, i > 1 && i < 11 && i !== 3 && i !== 8 ? 'headN' : 'head'));
    for (let i = 0; i < N; i++) { const q = R0 + i, c = cs[i];
      C.text(q, 0, c ? c.name : '', 'in'); C.text(q, 1, c ? c.cat : '', 'in'); C.num(q, 2, c ? c.qty : '', 'inNum'); C.text(q, 3, c ? c.unit : '', 'in'); C.num(q, 4, c ? c.uc : '', 'inUsd2');
      C.calc(q, 5, `C${q}*E${q}`, c ? c.qty * c.uc : 0, 'usd'); C.num(q, 6, c ? c.ul : '', 'inInt'); C.num(q, 7, c ? c.rul : '', 'inInt'); C.text(q, 8, c && c.once ? 'yes' : '', 'in');
      C.calc(q, 9, `IF(F${q}*G${q}=0,"",StartYear+H${q})`, c && c.qty * c.uc ? y0 + c.rul : '', 'int'); C.calc(q, 10, `'Worn away'!B${q}`, c ? E.ffbOf(c.raw, 0, 0) : 0, 'usd'); C.text(q, 11, c ? c.source : '', 'in'); C.text(q, 12, c ? c.note : '', 'in'); }
    C.text(R1 + 1, 0, 'Total', 'sumT'); for (let k = 1; k < 13; k++) k === 5 || k === 10 ? C.calc(R1 + 1, k, `SUM(${col(k)}${R0}:${col(k)}${R1})`, k === 5 ? cs.reduce((t, c) => t + c.qty * c.uc, 0) : p.rows[0].ffb, 'sum') : C.text(R1 + 1, k, '', 'sumT');

    /* Spending and Worn away: one row per component, one column per year */
    const grid = (title, sub, formula, value, total) => {
      const G = sheet(cache); G.text(1, 0, title, 'title'); G.text(2, 0, sub, 'soft'); G.text(4, 0, 'Component', 'head');
      for (let y = 0; y < Y; y++) { const k = col(y + 1); G.calc(4, y + 1, y ? `${col(y)}4+1` : 'StartYear', y0 + y, 'year'); for (let i = 0; i < N; i++) G.calc(R0 + i, y + 1, formula(R0 + i, k), cs[i] ? value(cs[i], y, i) : 0, 'usd'); G.calc(R1 + 1, y + 1, `SUM(${k}${R0}:${k}${R1})`, total(y), 'sum'); }
      for (let i = 0; i < N; i++) G.calc(R0 + i, 0, `IF(Components!A${R0 + i}="","",Components!A${R0 + i})`, cs[i] ? cs[i].name : '', 'text'); G.text(R1 + 1, 0, 'Total', 'sumT'); return G;
    };
    const age = k => `(${k}$4-StartYear)`, c$ = (k, q) => `Components!$${k}${q}`;
    const due = cs.map(c => new Set(c.qty * c.uc ? E.dueYears(c.raw) : []));
    const W = grid('Money spent each year', 'Each job at its cost today, raised by inflation to the year it comes due.', (q, k) => `IF(${c$('F', q)}*${c$('G', q)}=0,0,IF(IF(${c$('I', q)}="yes",${age(k)}=${c$('H', q)},AND(${age(k)}>=${c$('H', q)},MOD(${age(k)}-${c$('H', q)},${c$('G', q)})=0)),${c$('F', q)}*(1+Inflation)^${age(k)},0))`, (c, y, i) => due[i].has(y) ? c.qty * c.uc * Math.pow(1 + n(plan.inflation), y) : 0, y => sch[y].expense);
    const F = grid('How much has worn away', 'Fully funded balance: cost × years used ÷ useful life, at the start of each year.', (q, k) => `IF(${c$('F', q)}*${c$('G', q)}=0,0,IF(AND(${c$('I', q)}="yes",${age(k)}>${c$('H', q)}),0,${c$('F', q)}*(1+Inflation)^${age(k)}*MAX(0,MIN(${c$('G', q)},${c$('G', q)}-IF(${age(k)}<=${c$('H', q)},${c$('H', q)}-${age(k)},MOD(${c$('G', q)}-MOD(${age(k)}-${c$('H', q)},${c$('G', q)}),${c$('G', q)}))))/${c$('G', q)}))`, (c, y) => E.ffbOf(c.raw, y, plan.inflation), y => sch[y].ffb);

    /* Funding plan */
    const P = sheet(cache), units = Math.max(1, Math.round(n(plan.units, 1))); P.text(1, 0, '30-year funding plan', 'title'); P.text(2, 0, 'Interest is earned on the average balance of the year, and never on a negative one.', 'soft');
    ['Year', 'Start balance', 'Contribution', 'Special assessments', 'Spending', 'Interest', 'End balance', 'Fully funded balance', 'Percent funded', 'Average per home, per month', 'Below zero'].forEach((h, i) => P.text(4, i, h, 'headN'));
    p.rows.forEach((x, y) => { const q = 5 + y, k = col(y + 1);
      P.calc(q, 0, y ? `A${q - 1}+1` : 'StartYear', x.year, 'int'); P.calc(q, 1, y ? `G${q - 1}` : 'StartBalance', x.start, 'usd'); P.calc(q, 2, `FirstContribution*(1+Increase)^(A${q}-StartYear)`, x.contribution, 'usd');
      P.calc(q, 3, `SUMIF(Assumptions!$B$${s0}:$B$${s1},A${q},Assumptions!$C$${s0}:$C$${s1})`, x.special, 'usd'); P.calc(q, 4, `Spending!${k}${R1 + 1}`, x.expense, 'usd'); P.calc(q, 5, `MAX(0,B${q}+(C${q}+D${q}-E${q})/2)*Interest`, x.interest, 'usd');
      P.calc(q, 6, `B${q}+C${q}+D${q}-E${q}+F${q}`, x.end, 'usd'); P.calc(q, 7, `'Worn away'!${k}${R1 + 1}`, x.ffb, 'usd'); P.calc(q, 8, `IF(H${q}=0,"",B${q}/H${q})`, x.ffb > 0 ? x.start / x.ffb : '', 'pct'); P.calc(q, 9, `C${q}/Homes/12`, x.contribution / units / 12, 'usd2'); P.calc(q, 10, `IF(G${q}<0,A${q},"")`, x.end < 0 ? x.year : '', 'int'); });
    P.text(35, 0, 'Total', 'sumT'); [1, 6, 7, 8, 9, 10].forEach(k => P.text(35, k, '', 'sumT')); [[2, p.totalContribution], [3, p.rows.reduce((t, x) => t + x.special, 0)], [4, p.totalExpense], [5, p.totalInterest]].forEach(([k, v]) => P.calc(35, k, `SUM(${col(k)}5:${col(k)}34)`, v, 'sum'));

    /* Summary */
    const M = sheet(cache), neg = p.rows.filter(x => x.end < 0); const budget = n(plan.budget); M.calc(1, 0, 'Association', plan.name || 'Your association', 'title'); M.calc(2, 0, `"Reserve plan for "&StartYear&" to "&(StartYear+29)`, `Reserve plan for ${y0} to ${y0 + 29}`, 'soft');
    [['Funded at the start of the first year', `'Funding plan'!I5`, p.rows[0].ffb > 0 ? p.rows[0].start / p.rows[0].ffb : '', 'bigPct', 'Reserve balance divided by what has worn away'], ['Paid into reserves in the first year', 'FirstContribution', first, 'big', 'Change it in Assumptions'], ['Average per home, per month', 'FirstContribution/Homes/12', first / units / 12, 'big2', groups.length ? 'Homes pay different shares. See Assumptions.' : ''],
      ['Share of budgeted dues', 'IF(DuesBudget>0,FirstContribution/(DuesBudget+IF(ISNUMBER(TodayContribution),MAX(0,FirstContribution-TodayContribution),0)),"")', budget > 0 ? E.lenderCheck(plan, first).shareRaised / 100 : '', 'bigPct', 'Counts the dues increase. Lenders look for 15% in full condo reviews from January 4, 2027'], ['Lowest balance in 30 years', `MIN('Funding plan'!G5:G34)`, p.low.end, 'big', ''], ['First year below zero', `IF(COUNT('Funding plan'!K5:K34)=0,"Never",MIN('Funding plan'!K5:K34))`, neg.length ? neg[0].year : 'Never', 'bigInt', ''], ['Work expected over 30 years', `'Funding plan'!E35`, p.totalExpense, 'big', 'With inflation']]
      .forEach(([t, f, v, s, h], i) => { M.text(4 + i, 0, t); M.calc(4 + i, 1, f, v, s); M.text(4 + i, 2, h, 'soft'); });
    M.text(33, 0, 'Made with Roofyear from the board\'s own estimates. Not a professional reserve study.', 'soft');

    /* About */
    const B = sheet(cache); B.text(1, 0, 'About this workbook', 'title');
    ['Change the yellow cells in Assumptions and Components. The other sheets recalculate: Spending, Worn away, Funding plan and Summary.', 'Each component is replaced when its years left reach zero, and again every useful life, unless "Once only" says yes.', 'The contribution was worked out in Roofyear. Excel does not look for a new one when you change a cost or a rate. To do that, use Data, What-If Analysis, Goal Seek, or change the plan in Roofyear and export it again.', 'Changes made here do not go back to Roofyear. Copy the rows from Components and use "Paste from a spreadsheet" in Roofyear to bring them back.', 'Useful lives, years left and costs are the board\'s estimates. Real costs and dates will differ. Update the plan every year and after every large job.', 'This is not a professional reserve study, a structural integrity reserve study, or legal, engineering, lending or financial advice. Some states and lenders require a study by an independent or licensed professional, and this workbook does not meet that requirement.'].forEach((t, i) => B.text(3 + i * 2, 0, t, 'wrap'));

    const wide = [34, ...Array(Y).fill(11)], sheets = [
      ['Summary', M.xml({ tab: 'FF00664F', widths: [40, 22, 72], high: { 1: 27, 2: 18, 4: 21, 5: 21, 6: 21, 7: 21, 8: 21, 9: 21, 10: 21 }, first: true, drawing: true, portrait: true })],
      ['Assumptions', A.xml({ tab: 'FFF6BE00', widths: [42, 22, 24, 32] })],
      ['Components', C.xml({ tab: 'FFF6BE00', widths: [36, 20, 12, 12, 14, 14, 10, 10, 10, 10, 16, 48, 32], freeze: [1, 4], once: `I${R0}:I${R1}` })],
      ['Spending', W.xml({ tab: 'FF6D7B82', widths: wide, freeze: [1, 4] })], ['Worn away', F.xml({ tab: 'FF6D7B82', widths: wide, freeze: [1, 4] })],
      ['Funding plan', P.xml({ tab: 'FF00664F', widths: [10, 16, 16, 16, 16, 14, 16, 16, 12, 16, 12], freeze: [1, 4] })], ['About', B.xml({ tab: 'FFC3D0D6', widths: [96], portrait: true })]];
    const T = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/', CT = 'application/vnd.openxmlformats-officedocument.';
    return zip([
      ['[Content_Types].xml', `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${CT}spreadsheetml.sheet.main+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${CT}spreadsheetml.worksheet+xml"/>`).join('')}<Override PartName="/xl/styles.xml" ContentType="${CT}spreadsheetml.styles+xml"/><Override PartName="/xl/drawings/drawing1.xml" ContentType="${CT}drawing+xml"/><Override PartName="/xl/charts/chart1.xml" ContentType="${CT}drawingml.chart+xml"/></Types>`],
      ['_rels/.rels', `${HEAD}<Relationships xmlns="${PKG}"><Relationship Id="rId1" Type="${T}officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', `${HEAD}<workbook xmlns="${NS}" xmlns:r="${REL}"><bookViews><workbookView xWindow="0" yWindow="0" windowWidth="24000" windowHeight="12000"/></bookViews><sheets>${sheets.map((s, i) => `<sheet name="${s[0]}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><definedNames>${Object.keys(names).sort().map(k => `<definedName name="${k}">${names[k]}</definedName>`).join('')}</definedNames><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
      ['xl/_rels/workbook.xml.rels', `${HEAD}<Relationships xmlns="${PKG}">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${T}worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${T}styles" Target="styles.xml"/></Relationships>`],
      ['xl/styles.xml', styles()], ...sheets.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, s[1]]),
      ['xl/worksheets/_rels/sheet1.xml.rels', `${HEAD}<Relationships xmlns="${PKG}"><Relationship Id="rId1" Type="${T}drawing" Target="../drawings/drawing1.xml"/></Relationships>`],
      ['xl/drawings/drawing1.xml', drawing], ['xl/drawings/_rels/drawing1.xml.rels', `${HEAD}<Relationships xmlns="${PKG}"><Relationship Id="rId1" Type="${T}chart" Target="../charts/chart1.xml"/></Relationships>`], ['xl/charts/chart1.xml', chart(p.rows)]
    ]);
  }
  const api = { workbook };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RoofXlsx = api;
})(typeof self !== 'undefined' ? self : this);
