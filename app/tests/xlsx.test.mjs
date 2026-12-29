/* Opens the exported workbook in LibreOffice, makes it recalculate from nothing, and compares every year with the app's engine. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const load = p => { const m = { exports: {} }; new Function('module', 'self', readFileSync(new URL(p, import.meta.url), 'utf8'))(m, undefined); return m.exports; };
const E = load('../src/engine.js'), L = load('../src/library.js'), X = load('../src/xlsx.js');
const dir = mkdtempSync(join(tmpdir(), 'roofyear-')), office = ['/usr/bin/soffice', '/usr/bin/libreoffice'].find(existsSync);
const py = (code, ...a) => execFileSync('python3', ['-I', '-c', code, ...a], { encoding: 'utf8', maxBuffer: 1e8 });
const READ = `
import sys,json,openpyxl
wb=openpyxl.load_workbook(sys.argv[1],data_only=True); f=wb['Funding plan']; s=wb['Summary']
print(json.dumps({'rows':[[c.value for c in r] for r in f.iter_rows(min_row=5,max_row=34,max_col=10)],'summary':[[c.value for c in r] for r in s.iter_rows(max_col=3)],
 'errors':[ws.title+'!'+c.coordinate for ws in wb for r in ws.iter_rows() for c in r if isinstance(c.value,str) and c.value.startswith('#')]}))`;
const recalc = f => { execFileSync(office, ['--headless', '--convert-to', 'ods', '--outdir', dir, f], { stdio: 'ignore' }); const o = f.replace(/xlsx$/, 'ods'); execFileSync(office, ['--headless', '--convert-to', 'xlsx:Calc MS Excel 2007 XML', '--outdir', join(dir, 'out'), o], { stdio: 'ignore' }); return JSON.parse(py(READ, join(dir, 'out', f.split('/').pop()))); };
const compare = (got, p, first, tol = 0.01) => { const want = E.project(p, first).rows; got.rows.forEach((g, i) => { const w = want[i], t = [w.year, w.start, w.contribution, w.special, w.expense, w.interest, w.end, w.ffb]; t.forEach((v, k) => assert.ok(Math.abs(g[k] - v) <= tol, `row ${i} column ${k}: ${g[k]} vs ${v}`)); if (w.ffb) assert.ok(Math.abs(g[8] * 100 - w.percent) < 1e-6); }); };
const hard = () => { const p = L.sample(); p.name = '=HYPERLINK("http://example.com") & <Co>'; p.specials = [{ year: 2029, amount: 12000, label: 'Drainage' }]; p.groups = [{ name: 'Two bed', count: 12, share: 3.5 }, { name: 'Three bed', count: 12, share: 4.8333 }];
  p.components.push({ id: 'o', name: '+1 one-time', cat: 'grounds', qty: 1, unit: 'each', unitCost: 8000, ul: 30, rul: 2, oneTime: true, source: '', note: '' }, { id: 'n', name: 'Due now', cat: 'building', qty: 2, unit: 'each', unitCost: 750.5, ul: 1, rul: 0, source: '', note: '' }, { id: 'q', name: 'Older than its life', cat: 'building', qty: 1, unit: 'each', unitCost: 4000, ul: 8, rul: 12, source: '', note: '' }); return p; };

test('formulas give the same 30 years as the app', { skip: !office }, async () => {
  for (const [name, p] of [['sample', L.sample()], ['hard', hard()]]) {
    const first = E.solveAll(p).threshold.contribution, f = join(dir, name + '.xlsx');
    writeFileSync(f, await X.workbook(p, E, L, { first, goal: 'Keep a cushion', cache: false }));
    const got = recalc(f); assert.deepEqual(got.errors, []); compare(got, p, first);
    const share = got.summary.find(r => r[0] === 'Share of budgeted dues')[1]; assert.ok(Math.abs(share * 100 - E.lenderCheck(p, first).shareRaised) < 1e-6, 'lender share');
    const s = E.project(p, first); assert.ok(Math.abs(got.summary.find(r => r[0] === 'Lowest balance in 30 years')[1] - s.low.end) < 0.01); assert.equal(got.summary.find(r => r[0] === 'First year below zero')[1], 'Never');
  }
});
test('changing inputs in the workbook gives what the app would give', { skip: !office }, async () => {
  const p = L.sample(), f = join(dir, 'edit.xlsx'); writeFileSync(f, await X.workbook(p, E, L, { first: 20000, goal: 'x' }));
  // openpyxl drops saved results, so LibreOffice has to calculate again after the edit. Row 13 is the first spare row.
  py(`import sys,openpyxl
wb=openpyxl.load_workbook(sys.argv[1]); c=wb['Components']; a=wb['Assumptions']
c['H5']=2; c['E6']=3.1
for k,v in zip('ABCDEGH',['Added in Excel','Grounds',3,'each',2500,12,4]): c[k+'13']=v
names={n:d.attr_text for n,d in wb.defined_names.items()}
for n,v in [('Inflation',0.045),('Interest',0.01),('Increase',0.05),('StartBalance',80000),('FirstContribution',25000)]:
  s,r=names[n].split('!'); wb[s.strip("'")][r.replace('$','')]=v
wb.save(sys.argv[1])`, f);
  Object.assign(p, { inflation: 0.045, interest: 0.01, increase: 0.05, startBalance: 80000 }); p.components[0].rul = 2; p.components[1].unitCost = 3.1;
  p.components.push({ name: 'Added in Excel', cat: 'grounds', qty: 3, unit: 'each', unitCost: 2500, ul: 12, rul: 4 });
  const got = recalc(f); assert.deepEqual(got.errors, []); compare(got, p, 25000);
});
test('saved results match, so previews without a calculator show the right numbers', async () => {
  const p = hard(), f = join(dir, 'cache.xlsx'); writeFileSync(f, await X.workbook(p, E, L, { first: 21000, goal: 'x' }));
  compare(JSON.parse(py(READ, f)), p, 21000, 1e-6);
});
test('text that looks like a formula stays text', async () => {
  const f = join(dir, 'text.xlsx'); writeFileSync(f, await X.workbook(hard(), E, L, { first: 1, goal: 'x' }));
  const out = JSON.parse(py(`import sys,json,openpyxl
wb=openpyxl.load_workbook(sys.argv[1]); print(json.dumps([[c.value,c.data_type] for ws in (wb['Assumptions'],wb['Components']) for r in ws.iter_rows() for c in r if isinstance(c.value,str) and ('HYPERLINK' in c.value or c.value.startswith('+1'))]))`, f));
  assert.ok(out.length >= 2); out.forEach(([v, t]) => assert.notEqual(t, 'f', v));
});
