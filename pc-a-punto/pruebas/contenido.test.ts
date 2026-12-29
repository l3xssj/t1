import test from 'node:test';
import assert from 'node:assert/strict';
import { DIAGNOSTICOS, evaluar } from '../src/contenido/diagnosticos.ts';
import { GUIAS } from '../src/contenido/guias.ts';
import { GUIAS_COMPLETA } from '../src/contenido/guias-completa.ts';
import { GLOSARIO, TEMAS } from '../src/contenido/glosario.ts';
import { FUENTES } from '../src/contenido/fuentes.ts';

const guias = new Set([...GUIAS, ...GUIAS_COMPLETA].map((g) => g.id)), terminos = new Set(GLOSARIO.map((t) => t.id));
const todo = JSON.stringify([DIAGNOSTICOS, GUIAS, GUIAS_COMPLETA, GLOSARIO]);
test('los enlaces internos existen', () => {
  for (const g of [...GUIAS, ...GUIAS_COMPLETA]) { g.terminos.forEach((t) => assert.ok(terminos.has(t), `${g.id} → ${t}`)); g.fuentes.forEach((f) => assert.ok(f in FUENTES, f)); assert.ok(g.fuentes.length && g.revisada && g.siNo && g.resultado, g.id); }
  for (const t of GLOSARIO) { t.rel.forEach((r) => assert.ok(terminos.has(r) && r !== t.id, `${t.id} → ${r}`)); if (t.fuente) assert.ok(t.fuente in FUENTES); assert.ok(t.def && t.ejemplo && t.sirve); }
  for (const x of TEMAS) assert.ok(GLOSARIO.some((t) => t.tema === x.id), x.id);
  for (const d of DIAGNOSTICOS) for (const c of d.causas) { if (c.guia) assert.ok(guias.has(c.guia), c.guia); (c.fuentes ?? []).forEach((f) => assert.ok(f in FUENTES)); }
});
test('el glosario trae todas las siglas pedidas', () => { for (const s of ['BIOS', 'UEFI', 'TPM', 'NVMe', 'SATA', 'PCIe', 'VRAM', 'RAM', 'CPU', 'GPU', 'PSU', 'FPS', 'Hz', 'DLSS', 'FSR', 'TDP', 'Socket', 'Chipset', 'Latencia', 'Stuttering', 'Cuello de botella']) assert.ok(GLOSARIO.some((t) => t.termino === s), s); });
test('cualquier combinación de respuestas da al menos una causa', () => {
  for (const d of DIAGNOSTICOS) { let c: Record<string, string>[] = [{}]; for (const q of d.preguntas) c = c.flatMap((r) => q.ops.map((o) => ({ ...r, [q.id]: o.v }))); for (const r of c) assert.ok(evaluar(d, r).length > 0, d.id + JSON.stringify(r)); for (const q of d.preguntas) for (const o of q.ops) for (const k of Object.keys(o.suma ?? {})) assert.ok(d.causas.some((x) => x.id === k), `${d.id}: ${k}`); }
});
test('un disco con archivos nunca lleva a inicializarlo', () => { const d = DIAGNOSTICOS.find((x) => x.id === 'disco-no-aparece')!; for (const donde of ['m2', 'sata', 'usb']) for (const admin of ['negro', 'azul', 'no', 'ns']) for (const bios of ['si', 'no', 'ns']) assert.ok(!evaluar(d, { disco: 'usado', donde, admin, bios }).some((x) => x.causa.id === 'inicializar')); assert.ok(d.urgente); });
test('los riesgos altos llevan aviso', () => { for (const d of DIAGNOSTICOS) for (const c of d.causas) if (c.riesgo !== 'bajo') assert.ok(c.aviso || c.ayuda.length > 20, `${d.id}/${c.id}`); });
test('no se pide pegar comandos, tocar el registro ni desactivar protecciones', () => { for (const m of [/regedit/i, /diskpart/i, /powershell/i, /format [a-z]:/i, /bcdedit/i, /desactiva(r)? (el )?(antivirus|defender|firewall|arranque seguro)/i, /símbolo del sistema/i]) assert.ok(!m.test(todo), String(m)); });
test('no hay promesas ni tópicos', () => { for (const m of [/garantizad[oa]/i, /100 ?% (seguro|compatible)/i, /el mejor del mercado/i, / · /, /→/]) assert.ok(!m.test(todo), String(m)); });
