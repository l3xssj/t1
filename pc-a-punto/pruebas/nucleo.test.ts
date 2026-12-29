import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { aplicarHallazgos, decodificar, leer } from '../src/nucleo/importar.ts';
import { identificarCpu, limpiarCpu, tipoDisco, esIntegrada } from '../src/nucleo/piezas.ts';
import { comprobar, win11 } from '../src/nucleo/compat.ts';
import { completo, consejos } from '../src/nucleo/consejos.ts';
import { datosVacios, pcVacio, sanear } from '../src/nucleo/tipos.ts';
import { pcEjemplo } from '../src/nucleo/ejemplo.ts';
import { textoPc, totalPlan, bloquesPc } from '../src/nucleo/informe.ts';
import { mapa } from '../src/marca/mapa.ts';

const muestra = (f: string) => { const b = readFileSync(new URL(`./muestras/${f}`, import.meta.url)); return leer(decodificar(b.buffer.slice(b.byteOffset, b.byteOffset + b.length) as ArrayBuffer)); };
const importar = (f: string) => aplicarHallazgos(pcVacio(), muestra(f)!.hallazgos);

test('DxDiag real de un sobremesa ASUS en español', () => {
  const p = importar('dxdiag-c.txt');
  assert.equal(p.cpu.modelo, 'Intel Core i5-13420H'); assert.equal(p.gpu.modelo, 'NVIDIA GeForce RTX 5060'); assert.equal(p.gpu.vram, 8);
  assert.equal(p.ram.gb, 16); assert.equal(p.so.nombre, 'Windows 11 Home 64-bit'); assert.equal(p.so.modo, 'UEFI');
  assert.deepEqual([p.monitor.resolucion, p.monitor.hzActual, p.monitor.modelo], ['1920 x 1080', 180, 'MSI G255PF E2']);
  assert.equal(p.discos.length, 1); assert.deepEqual([p.discos[0]!.tipo, p.discos[0]!.gb, p.discos[0]!.libre, p.discos[0]!.sistema], ['SSD NVMe', 950, 287, true]);
});
test('DxDiag real con dos monitores no duplica la gráfica', () => {
  const p = importar('dxdiag-d.txt'); assert.equal(p.cpu.modelo, 'AMD Ryzen 7 5700X'); assert.equal(p.ram.gb, 64); assert.equal(p.gpu.vram, 16); assert.match(p.placa.modelo, /Gigabyte.*B550M DS3H AC/);
  assert.equal(muestra('dxdiag-d.txt')!.hallazgos.filter((h) => h.clave === 'gpu').length, 1); assert.equal(identificarCpu(p.cpu.modelo)!.zocalo, 'AM4');
});
test('DxDiag real de un portátil con Windows en polaco elige la gráfica buena', () => { const p = importar('dxdiag-b.txt'); assert.match(p.gpu.modelo, /RTX 4060 Laptop/); assert.equal(p.gpu.vram, 8); assert.equal(p.monitor.hzActual, 144); });

test('msinfo32 en español y UTF-16 (muestra sintética)', () => {
  const t = ['Informe de Información del sistema', '[Resumen del sistema]', '', 'Elemento\tValor', 'Nombre del SO\tMicrosoft Windows 10 Pro', 'Nombre del sistema\tPC-DE-ALGUIEN', 'Procesador\tIntel(R) Core(TM) i5-9600K CPU @ 3.70GHz, 3696 Mhz, 6 procesadores principales', 'Modo de BIOS\tUEFI', 'Fabricante de placa base\tMicro-Star International Co., Ltd.', 'Producto de placa base\tMPG Z390 GAMING PLUS (MS-7B51)', 'Estado de arranque seguro\tDesactivado', 'Nombre de usuario\tPC\\alguien', 'Memoria física instalada (RAM)\t16,0 GB', '', '[Pantalla]', 'Elemento\tValor', 'Nombre\tNVIDIA GeForce GTX 1650', '', '[Discos]', 'Elemento\tValor', 'Modelo\tKINGSTON SA400S37240G', 'Tamaño\t223,57 GB (240.055.004.160 bytes)', 'Modelo\tST1000DM003-1SB102', 'Tamaño\t931,51 GB (1.000.202.273.280 bytes)', '', '[Red]', 'Nombre\tAdaptador'].join('\r\n');
  const b = new Uint8Array(2 + t.length * 2); b.set([0xff, 0xfe]); [...t].forEach((c, i) => { b[2 + i * 2] = c.charCodeAt(0) & 255; b[3 + i * 2] = c.charCodeAt(0) >> 8; });
  const l = leer(decodificar(b.buffer))!, p = aplicarHallazgos(pcVacio(), l.hallazgos);
  assert.equal(l.formato, 'msinfo32'); assert.equal(p.cpu.modelo, 'Intel Core i5-9600K'); assert.match(p.placa.modelo, /MPG Z390 GAMING PLUS/); assert.equal(p.so.arranqueSeguro, 'no'); assert.equal(p.ram.gb, 16); assert.equal(p.gpu.modelo, 'NVIDIA GeForce GTX 1650');
  assert.deepEqual(p.discos.map((d) => [d.tipo, d.gb]), [['SSD SATA', 224], ['HDD', 932]]);
  assert.ok(!JSON.stringify(l.hallazgos).includes('alguien') && !JSON.stringify(l.hallazgos).includes('ALGUIEN'), 'no debe mostrar nombres de equipo o usuario');
});
test('un archivo cualquiera se rechaza sin romper nada', () => { assert.equal(leer('hola'), null); assert.equal(leer(''), null); assert.equal(leer(decodificar(new Uint8Array([0xff, 0xfe]).buffer)), null); assert.equal(leer(decodificar(new Uint8Array(5000).map((_, i) => i % 251).buffer)), null); });

test('procesadores: generación, zócalo y Windows 11', () => {
  const casos: [string, string, string][] = [
    ['Intel(R) Core(TM) i5-9600K CPU @ 3.70GHz', 'LGA1151 (serie 300)', 'si'], ['Intel Core i7-7700K', 'LGA1151 (series 100 y 200)', 'duda'], ['Intel Core i5-4460', 'LGA1150', 'no'], ['Intel Core i5-12400F', 'LGA1700', 'si'], ['Intel Core i7-14700K', 'LGA1700', 'si'],
    ['Intel Core Ultra 7 265K', 'LGA1851', 'si'], ['Intel Core i5-1135G7', '', 'si'], ['Intel Core i7-8565U', '', 'si'], ['AMD Ryzen 5 3600', 'AM4', 'si'], ['AMD Ryzen 5 2600', 'AM4', 'si'], ['AMD Ryzen 3 2200G', 'AM4', 'no'], ['AMD Ryzen 7 1700', 'AM4', 'no'], ['AMD Ryzen 7 7800X3D', 'AM5', 'si'], ['AMD Ryzen 7 5800H', '', 'si'], ['AMD FX-8350', '', 'no'],
  ];
  for (const [m, z, w] of casos) { const c = identificarCpu(m)!; assert.equal(c.zocalo, z, m); assert.equal(c.w11, w, m); }
  assert.equal(identificarCpu(''), null); assert.equal(identificarCpu('algo raro')!.w11, 'duda'); assert.equal(limpiarCpu('AMD Ryzen 7 5700X 8-Core Processor              (16 CPUs), ~3.4GHz'), 'AMD Ryzen 7 5700X');
});
test('discos: tipo por el modelo, sin asegurar lo que no se sabe', () => {
  assert.deepEqual(tipoDisco('NVMe SAMSUNG MZVMA1T0HCLD'), { tipo: 'SSD NVMe', seguro: true }); assert.equal(tipoDisco('KINGSTON SA400S37240G').tipo, 'SSD SATA'); assert.equal(tipoDisco('ST1000DM003-1SB102').tipo, 'HDD'); assert.equal(tipoDisco('KIOXIA-EXCERIA G2 SSD').tipo, 'SSD NVMe'); assert.equal(tipoDisco('Disco misterioso').tipo, ''); assert.equal(tipoDisco('WDC WD10EZEX-08WN4A0').tipo, 'HDD'); assert.equal(tipoDisco('Samsung SSD 860 EVO 500GB').tipo, 'SSD SATA');
  assert.ok(esIntegrada('Intel(R) UHD Graphics 630')); assert.ok(esIntegrada('AMD Radeon(TM) Graphics')); assert.ok(!esIntegrada('NVIDIA GeForce GTX 1650')); assert.ok(!esIntegrada('AMD Radeon RX 6600')); assert.ok(!esIntegrada('Intel Arc B580'));
});

test('compatibilidad: nunca «comprobada» si falta un dato clave', () => {
  const v = pcVacio();
  assert.equal(comprobar(v, { tipo: 'ssd-nvme' }).nivel, 'desconocida'); assert.equal(comprobar(v, { tipo: 'ram', ram: 'DDR4', gb: 16 }).nivel, 'desconocida'); assert.equal(comprobar(v, { tipo: 'cpu', modelo: 'Intel Core i7-9700K' }).nivel, 'desconocida'); assert.equal(comprobar(v, { tipo: 'gpu', largo: null, w: null, conector: '' }).nivel, 'desconocida');
  assert.ok(comprobar(v, { tipo: 'ssd-nvme' }).faltan.length > 0);
});
test('compatibilidad con el equipo de ejemplo', () => {
  const p = pcEjemplo();
  const n = comprobar(p, { tipo: 'ssd-nvme' }); assert.equal(n.nivel, 'probable'); assert.ok(n.motivos.join().includes('SATA5'), 'avisa de los puertos que se apagan');
  p.placa.m2Libres = 1; assert.equal(comprobar(p, { tipo: 'ssd-nvme' }).nivel, 'comprobada'); p.placa.m2Libres = 0; assert.equal(comprobar(p, { tipo: 'ssd-nvme' }).nivel, 'incompatible');
  assert.equal(comprobar(p, { tipo: 'ram', ram: 'DDR5', gb: 16 }).nivel, 'incompatible'); assert.equal(comprobar(p, { tipo: 'ram', ram: 'DDR4', gb: 16 }).nivel, 'probable'); p.ram.modulos = 2; p.ram.ranuras = 4; assert.equal(comprobar(p, { tipo: 'ram', ram: 'DDR4', gb: 16 }).nivel, 'comprobada'); assert.equal(comprobar(p, { tipo: 'ram', ram: 'DDR4', gb: 128 }).nivel, 'incompatible');
  assert.equal(comprobar(p, { tipo: 'cpu', modelo: 'Intel Core i7-9700K' }).nivel, 'probable'); assert.equal(comprobar(p, { tipo: 'cpu', modelo: 'Intel Core i7-7700K' }).nivel, 'incompatible'); assert.equal(comprobar(p, { tipo: 'cpu', modelo: 'AMD Ryzen 5 5600X' }).nivel, 'incompatible');
  p.caja.largoGpu = 300; p.fuente.w = 550; assert.equal(comprobar(p, { tipo: 'gpu', largo: 320, w: 500, conector: 'si' }).nivel, 'incompatible'); assert.equal(comprobar(p, { tipo: 'gpu', largo: 250, w: 500, conector: 'si' }).nivel, 'comprobada'); assert.equal(comprobar(p, { tipo: 'gpu', largo: 250, w: 500, conector: '' }).nivel, 'probable');
});
test('compatibilidad en portátil', () => { const p = pcVacio(); p.tipo = 'portatil'; assert.equal(comprobar(p, { tipo: 'cpu', modelo: 'Intel Core i7-9700K' }).nivel, 'incompatible'); assert.equal(comprobar(p, { tipo: 'gpu', largo: 200, w: 500, conector: 'si' }).nivel, 'incompatible'); assert.equal(comprobar(p, { tipo: 'ssd-sata' }).nivel, 'desconocida'); p.ram.tipo = 'DDR4'; p.ram.modulos = 1; p.ram.ranuras = 2; assert.equal(comprobar(p, { tipo: 'ram', ram: 'DDR4', gb: 8 }).nivel, 'probable'); });
test('Intel de 12.ª a 14.ª generación sin tipo de memoria: no se adivina', () => { const p = pcVacio(); p.cpu.modelo = 'Intel Core i5-12400F'; assert.equal(comprobar(p, { tipo: 'ram', ram: 'DDR4', gb: 16 }).nivel, 'desconocida'); });

test('Windows 11: vacío, incompleto, no apto y apto', () => {
  const v = pcVacio(); assert.equal(win11(v).nivel, 'desconocido');
  const p = pcEjemplo(); assert.equal(win11(p).nivel, 'revisar'); p.so.tpm = '2.0'; p.so.modo = 'UEFI'; p.discos[0]!.sistema = true; assert.equal(win11(p).nivel, 'si'); p.so.modo = 'Heredado'; assert.equal(win11(p).nivel, 'revisar'); p.cpu.modelo = 'Intel Core i5-4460'; assert.equal(win11(p).nivel, 'no');
});
test('consejos: lo gratis va antes y no se recomienda comprar memoria a quien tiene 16 GB', () => {
  const p = pcEjemplo(); p.monitor.hzActual = 60; let c = consejos(p); assert.equal(c[0]!.id, 'hz'); assert.ok(c.some((x) => x.id === 'ram-no')); assert.ok(!c.some((x) => x.id === 'ram'));
  p.discos[2]!.sistema = true; p.monitor.hzActual = 240; c = consejos(p); assert.ok(c.some((x) => x.id === 'ssd')); p.discos.forEach((d) => (d.sistema = false)); p.discos[0]!.sistema = true; assert.ok(!consejos(p).some((x) => x.id === 'ssd'), 'con Windows en SSD no se recomienda otro SSD');
  const w = pcVacio(); w.cpu.modelo = 'Intel Core i5-4460'; w.so.nombre = 'Windows 10 Home'; w.ram.gb = 4; assert.deepEqual(consejos(w).slice(0, 2).map((x) => x.id), ['esu', 'ram']); assert.ok(consejos(pcVacio()).length > 0);
});
test('completar la ficha', () => { assert.equal(completo(pcVacio()).hechos, 0); const c = completo(pcEjemplo()); assert.ok(c.hechos >= 6 && c.faltan.includes('Fuente de alimentación')); });

test('copias de seguridad: se sanea lo que venga de fuera', () => {
  assert.equal(sanear(null), null); assert.equal(sanear({ version: 2, pcs: [] }), null); assert.equal(sanear({ version: 1, pcs: [] }), null); assert.equal(sanear('x'), null);
  const d = datosVacios(); d.pcs[0] = pcEjemplo(); d.activo = d.pcs[0].id; assert.deepEqual(sanear(JSON.parse(JSON.stringify(d))), d);
  const raro = sanear({ version: 1, activo: 'no', pcs: [{ id: 'a', nombre: 5, ram: { gb: -3, tipo: 'DDR9' }, discos: 'x', extra: 1 }], planes: { a: { deseos: [{ pieza: 'x', enlace: 'javascript:alert(1)', precio: 'gratis', prioridad: 9 }] } } })!;
  assert.equal(raro.activo, 'a'); assert.equal(raro.pcs[0]!.ram.gb, null); assert.equal(raro.pcs[0]!.ram.tipo, ''); assert.deepEqual(raro.pcs[0]!.discos, []); assert.equal(raro.planes.a!.deseos[0]!.enlace, ''); assert.equal(raro.planes.a!.deseos[0]!.precio, null); assert.equal(raro.planes.a!.deseos[0]!.prioridad, 2);
});
test('informe: la ficha para vender no lleva datos privados', () => { const p = pcEjemplo(); p.notas = 'SECRETO'; p.nombre = 'PC de Ana'; p.discos[0]!.libre = 12; const t = textoPc(p) + JSON.stringify(bloquesPc(p, true)); assert.ok(!t.includes('SECRETO') && !t.includes('Ana') && !t.includes('libres')); assert.match(t, /i5-9600K/); });
test('plan: suma pendiente, gastado y piezas sin precio', () => { const d = (precio: number | null, comprado = false) => ({ id: '1', pieza: 'x', precio, enlace: '', prioridad: 1 as const, motivo: '', comprado }); assert.deepEqual(totalPlan({ objetivo: '', presupuesto: 200, deseos: [d(100), d(50.5), d(null), d(30, true)], tareas: [], historial: [] }), { total: 150.5, sinPrecio: 1, gastado: 30 }); });
test('mapa: escapa lo que escribe la persona', () => { const p = pcVacio(); p.cpu.modelo = '<img src=x onerror=alert(1)>'; assert.ok(!mapa(p).includes('<img')); });
