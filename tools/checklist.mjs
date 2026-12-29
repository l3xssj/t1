/* The walk-around checklist, made from the app's own component library so both always match. */
export function checklist(L, site) {
  const cats = Object.entries(L.CATS).map(([k, name]) => [name, L.LIB.filter(c => c.cat === k)]).filter(c => c[1].length);
  const row = (n = '', u = '', l = '') => `<tr><td>${n}</td><td class="u">${u}</td><td></td><td></td><td class="u">${l}</td><td></td><td></td></tr>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Walk-around checklist for a reserve plan</title><style>
@font-face{font-family:Overpass;src:url(../site/overpass.woff2) format("woff2");font-weight:100 900}
@page{size:letter;margin:.5in .55in}*{box-sizing:border-box}body{margin:0;font:9.4pt/1.3 Overpass,Arial,sans-serif;color:#17252b}h1{font-size:21pt;line-height:1.05;letter-spacing:-.02em;margin:0 0 5pt}p{margin:0 0 6pt}
.meta{display:grid;grid-template-columns:2fr 1fr 1.4fr;gap:14pt;margin:9pt 0 9pt}.meta div{border-bottom:.8pt solid #17252b;padding:0 0 13pt;font-size:8.4pt;color:#4d5f67}
table{border-collapse:collapse;width:100%}th{text-align:left;font-size:8pt;font-weight:700;color:#fff;background:#00664f;padding:4pt 4pt 2.5pt;vertical-align:bottom;line-height:1.15}td{border:.5pt solid #9fb0b8;padding:3.6pt 4pt 2pt;height:17pt}thead{display:table-header-group}tr{break-inside:avoid}
.u{color:#4d5f67;font-size:8.4pt}.c td{background:#dfeaf0;font-weight:800;border-color:#9fb0b8;padding:3.4pt 4pt 1.8pt;height:auto;break-after:avoid}.tips{columns:2;column-gap:20pt;margin:8pt 0 0;padding-left:12pt}.tips li{margin-bottom:3pt}.foot{color:#4d5f67;font-size:8pt;margin-top:7pt}</style></head><body>
<h1>Walk-around checklist for a reserve plan</h1><p>Go with one other person, a phone camera and a measuring app. Fill in only what the association has to maintain. Skip the rest.</p>
<div class="meta"><div>Association</div><div>Date</div><div>Walked by</div></div>
<table><colgroup><col style="width:27%"><col style="width:9%"><col style="width:10%"><col style="width:11%"><col style="width:10%"><col style="width:10%"><col></colgroup><thead><tr><th>Component</th><th>Measure in</th><th>How much</th><th>Last replaced</th><th>Typical life, years</th><th>Years left, your view</th><th>Condition, photo number, bid</th></tr></thead><tbody>
${cats.map(([n, cs]) => `<tr class="c"><td colspan="7">${n}</td></tr>` + cs.map(c => row(c.name, c.unit, c.lifeRange || c.ul)).join('')).join('')}
<tr class="c"><td colspan="7">Anything else</td></tr>${row().repeat(5)}</tbody></table>
<ul class="tips"><li>Old invoices are the best source for sizes and dates.</li><li>Your declaration says who owns what. A roof can belong to the owner.</li><li>0 years left means it is due in the first year of the plan.</li><li>Leave out small jobs that the yearly budget already covers.</li><li>Do not judge balconies, elevators or structural concrete yourself. Call a professional.</li><li>Ask for local bids on your three largest items.</li></ul>
<p class="foot">Typical lives are published starting points and vary with climate, quality and care. This is not a professional inspection. Made by Roofyear, a reserve planner for small HOA and condo boards: ${site}</p></body></html>`;
}
