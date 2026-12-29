import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const load = p => { const m = { exports: {} }; new Function('module', 'self', readFileSync(new URL(p, import.meta.url), 'utf8'))(m, undefined); return m.exports; };
const E = load('../src/engine.js'), L = load('../src/library.js');
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ''} ${a} vs ${b}`);
const plan = o => Object.assign({ units: 10, startYear: 2027, startBalance: 10000, budget: 60000, contribution: 6000, increase: 0, interest: 0, inflation: 0, threshold: 0, fullBy: 15, specials: [], groups: [], components: [] }, o);

test('a component due now, then every useful life', () => {
  assert.deepEqual(E.dueYears({ ul: 10, rul: 0 }), [0, 10, 20]);
  assert.deepEqual(E.dueYears({ ul: 12, rul: 5 }), [5, 17, 29]);
  assert.deepEqual(E.dueYears({ ul: 12, rul: 5, oneTime: true }), [5]);
});
test('percent funded follows the published formula: $10,000, 10-year life, 4 years used = $4,000', () => {
  const p = plan({ startBalance: 3000, components: [{ id: 'a', qty: 1, unitCost: 10000, ul: 10, rul: 6 }] });
  const f = E.percentFunded(p); assert.equal(f.ffb, 4000); assert.equal(f.percent, 75);
});
test('cash flow checked by hand, with interest on the average balance', () => {
  const p = plan({ startBalance: 1000, interest: 0.1, components: [{ id: 'a', qty: 1, unitCost: 500, ul: 30, rul: 0 }] });
  const r = E.project(p, 200).rows[0];           // flow -300, average 850, interest 85
  assert.equal(r.interest, 85); assert.equal(r.end, 785);
});
test('no interest is earned on a negative balance', () => {
  const p = plan({ startBalance: 0, interest: 0.1, components: [{ id: 'a', qty: 1, unitCost: 5000, ul: 30, rul: 0 }] });
  assert.equal(E.project(p, 0).rows[1].interest, 0);
});
test('each solved plan meets its goal, and one dollar less does not', () => {
  const p = L.sample();
  for (const k of ['baseline', 'threshold', 'full']) {
    const c = E.solveAll(p)[k].contribution, ok = E.goals[k](p);
    assert.ok(ok(E.project(p, c)), k); assert.ok(!ok(E.project(p, c - 1)), k + ' is minimal');
  }
});
test('15% line: the budget grows when higher dues pay for the reserve', () => {
  // The example in the trade groups' letter to FHFA, November 19, 2026: 100 homes, $500 a month, 10% to reserves.
  const p = plan({ units: 100, budget: 600000, contribution: 60000 }), at = c => E.lenderCheck(p, c);
  assert.equal(at(60000).share, 10); assert.equal(at(60000).ok, false);
  assert.equal(at(90000).share, 15, '15% of the old budget');
  near(at(90000).shareRaised, 14.2857, 0.0001, 'but 14.3% of the budget owners would really pay'); assert.equal(at(90000).ok, false);
  near(at(60000).target15, 95294.12, 0.01); assert.equal(at(95295).ok, true); assert.equal(at(95294).ok, false);
});
test('15% line: other cases', () => {
  assert.equal(E.lenderCheck(plan({ budget: '' }), 100), null);
  const known = E.lenderCheck(plan({ budget: 100000, contribution: 20000 }), 20000); assert.equal(known.ok, true); assert.equal(known.shareRaised, 20);
  const less = E.lenderCheck(plan({ budget: 100000, contribution: 20000 }), 12000); assert.equal(less.ok, false); assert.equal(less.target15, 15000);
  const unknown = E.lenderCheck(plan({ budget: 100000, contribution: '' }), 15000); assert.equal(unknown.shareRaised, 15, 'without today\'s contribution only today\'s budget can be used');
});
test('rolling forward one year keeps the same 30-year path', () => {
  const p = L.sample(); p.components.push({ id: 'x', name: 'Drain repair', cat: 'grounds', qty: 1, unit: 'each', unitCost: 9000, ul: 30, rul: 0, oneTime: true }, { id: 'z', name: 'Tree trimming', cat: 'grounds', qty: 1, unit: 'each', unitCost: 1200, ul: 3, rul: 0 });
  p.specials = [{ year: 2027, amount: 5000 }, { year: 2030, amount: 7000 }];
  const c = 20000, n = E.rollForward(p, c), a = E.project(p, c).rows, b = E.project(n, c * (1 + p.increase)).rows;
  assert.equal(n.startYear, 2028); assert.equal(n.contribution, c);
  assert.ok(!n.components.some(k => k.name === 'Drain repair'), 'finished one-time work leaves the list');
  assert.equal(n.components.find(k => k.name === 'Tree trimming').rul, 2);
  assert.deepEqual(n.specials.map(s => s.year), [2030]);
  for (let i = 0; i < 29; i++) near(b[i].end, a[i + 1].end, 40, 'year ' + b[i].year); // unit costs are kept to 4 decimals
  assert.equal(p.startYear, 2027, 'the original plan is not changed');
});
