import type { PC, TipoDisco } from './tipos.ts';
import { nuevoId } from './tipos.ts';
import { esIntegrada, limpiarCpu, limpiarGpu, tipoDisco } from './piezas.ts';

/** Un dato encontrado en el archivo. `nota` avisa cuando es una deducción y no una lectura directa. */
export interface Hallazgo { clave: string; etiqueta: string; valor: string; nota?: string; aplicar: (p: PC) => void }
export interface Lectura { formato: 'dxdiag' | 'msinfo32'; hallazgos: Hallazgo[]; ignorados: string[] }

/** Windows guarda estos archivos en UTF-16, UTF-8 o ANSI según la versión. */
export function decodificar(buf: ArrayBuffer): string {
  const b = new Uint8Array(buf);
  if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(b.subarray(2));
  if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(b.subarray(2));
  if (b[0] === 0xef && b[1] === 0xbb && b[2] === 0xbf) return new TextDecoder('utf-8').decode(b.subarray(3));
  let ceros = 0; const n = Math.min(b.length, 400);
  for (let i = 1; i < n; i += 2) if (b[i] === 0) ceros++;
  if (n > 20 && ceros > n / 4) return new TextDecoder('utf-16le').decode(b);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1252').decode(b); }
}

const numero = (s: string): number | null => {
  const m = s.replace(/\s/g, '').match(/\d+(?:[.,]\d+)*/); if (!m) return null;
  let t = m[0];
  const ult = Math.max(t.lastIndexOf('.'), t.lastIndexOf(','));
  if (ult >= 0) { const dec = t.length - ult - 1; t = dec === 3 && !/[.,].*[.,]/.test(t) && Number(t.slice(0, ult)) > 0 ? t.replace(/[.,]/g, '') : t.slice(0, ult).replace(/[.,]/g, '') + '.' + t.slice(ult + 1); }
  const v = Number(t); return Number.isFinite(v) ? v : null;
};
const aGbRam = (mb: number) => Math.max(1, Math.round(mb / 1024));
const vacio = (s: string) => !s || /^(system (manufacturer|product name|version)|to be filled|default string|unknown|not (found|available)|o\.?e\.?m|desconocido|no disponible|n\/a)/i.test(s.trim());

export function leer(texto: string): Lectura | null {
  if (/^\s*System Information\s*$/m.test(texto) && /^\s*(Card name|Processor):/m.test(texto)) return leerDxdiag(texto);
  if (/BaseBoard Product|Producto de (la )?placa base|Modo de BIOS|BIOS Mode/i.test(texto)) return leerMsinfo(texto);
  return null;
}

function leerDxdiag(t: string): Lectura {
  const h: Hallazgo[] = [];
  const lineas = t.split(/\r?\n/);
  const todos = (k: string) => lineas.flatMap((l) => { const m = l.match(new RegExp(`^\\s*${k}:\\s*(.*?)\\s*$`)); return m ? [m[1]!] : []; });
  const uno = (k: string) => todos(k)[0] ?? '';

  const so = uno('Operating System').replace(/\s*\(\d+\.\d+, Build.*$/, '').trim();
  if (!vacio(so)) h.push({ clave: 'so', etiqueta: 'Windows', valor: so, aplicar: (p) => { p.so.nombre = so; } });
  const bios = uno('BIOS').match(/type:\s*(UEFI|BIOS|Legacy)/i)?.[1];
  if (bios) { const v = /uefi/i.test(bios) ? 'UEFI' : 'Heredado'; h.push({ clave: 'modo', etiqueta: 'Modo de arranque', valor: v, aplicar: (p) => { p.so.modo = v; } }); }
  const cpu = limpiarCpu(uno('Processor'));
  if (!vacio(cpu)) h.push({ clave: 'cpu', etiqueta: 'Procesador', valor: cpu, aplicar: (p) => { p.cpu.modelo = cpu; } });
  const mb = numero(uno('Memory'));
  if (mb) { const gb = aGbRam(mb); h.push({ clave: 'ram', etiqueta: 'Memoria RAM', valor: `${gb} GB`, aplicar: (p) => { p.ram.gb = gb; } }); }

  const fab = uno('System Manufacturer'), mod = uno('System Model');
  if (!vacio(mod)) {
    const marca = vacio(fab) ? '' : fab.replace(/,?\s*(Co\.?,?\s*Ltd\.?|Inc\.?|Corporation|International|Technology|COMPUTER)\b\.?/gi, '').replace(/[.,]+\s*$/, '').trim();
    const v = `${marca} ${mod}`.trim();
    h.push({ clave: 'placa', etiqueta: 'Placa base o modelo del equipo', valor: v, nota: /^MS-/i.test(mod) ? 'MSI guarda aquí su código interno. Busca ese código en su web para saber el nombre comercial.' : 'En un PC montado por piezas suele ser la placa. En uno de marca o portátil, el modelo del equipo.', aplicar: (p) => { p.placa.modelo = v; } });
  }

  // Tarjetas gráficas: se repiten una vez por monitor.
  const bloques = t.split(/^\s*Card name:\s*/m).slice(1);
  const gpus = new Map<string, { vram: number | null; modo: string; monitor: string }>();
  for (const b of bloques) {
    const nombre = limpiarGpu(b.split(/\r?\n/)[0]!);
    const c = (k: string) => b.match(new RegExp(`^\\s*${k}:\\s*(.*?)\\s*$`, 'm'))?.[1] ?? '';
    const ded = numero(c('Dedicated Memory').replace(/MB.*/, ''));
    if (!gpus.has(nombre)) gpus.set(nombre, { vram: ded ? Math.round(ded / 1024) : null, modo: c('Current Mode'), monitor: c('Monitor Model') });
  }
  const orden = [...gpus].sort((a, b) => Number(esIntegrada(a[0])) - Number(esIntegrada(b[0])));
  if (orden.length) {
    const [n, g] = orden[0]!; const vr = !esIntegrada(n) && g.vram ? g.vram : null;
    h.push({ clave: 'gpu', etiqueta: 'Tarjeta gráfica', valor: n + (vr ? `, ${vr} GB` : ''), nota: orden.length > 1 ? `También aparece ${orden.slice(1).map((x) => x[0]).join(' y ')}.` : undefined, aplicar: (p) => { p.gpu.modelo = n; p.gpu.vram = vr; } });
    const con = orden.find((x) => /\d+ x \d+/.test(x[1].modo));
    const modo = con?.[1].modo.match(/(\d{3,5}) x (\d{3,5}).*?\((\d+)Hz\)/);
    if (con && modo) {
      const res = `${modo[1]} x ${modo[2]}`, hz = Number(modo[3]); const mon = vacio(con[1].monitor) ? '' : con[1].monitor;
      h.push({ clave: 'monitor', etiqueta: 'Monitor', valor: `${mon ? mon + ', ' : ''}${res} a ${hz} Hz ahora mismo`, nota: 'Son los hercios que usa Windows ahora, no el máximo del monitor.', aplicar: (p) => { if (mon) p.monitor.modelo = mon; p.monitor.resolucion = res; p.monitor.hzActual = hz; } });
    }
  }

  // Unidades: DxDiag lista letras (C:, D:), así que se agrupan por modelo de disco.
  const zona = t.split(/^\s*Disk & DVD\/CD-ROM Drives\s*$/m)[1] ?? '';
  const discos = new Map<string, { gb: number; libre: number; sistema: boolean; letras: string[] }>();
  for (const b of zona.split(/^\s*Drive:\s*/m).slice(1)) {
    const letra = b.match(/^([A-Z]):/)?.[1]; const total = b.match(/^\s*Total Space:\s*([\d.,]+)\s*GB/m)?.[1]; const libre = b.match(/^\s*Free Space:\s*([\d.,]+)\s*GB/m)?.[1]; const modelo = b.match(/^\s*Model:\s*(.+?)\s*$/m)?.[1];
    if (!letra || !total || !modelo) continue;
    const d = discos.get(modelo) ?? { gb: 0, libre: 0, sistema: false, letras: [] };
    d.gb += numero(total) ?? 0; d.libre += numero(libre ?? '0') ?? 0; d.sistema ||= letra === 'C'; d.letras.push(letra + ':'); discos.set(modelo, d);
  }
  añadirDiscos(h, [...discos].map(([modelo, d]) => ({ modelo, gb: d.gb, libre: d.libre, sistema: d.sistema, donde: d.letras.join(' ') })));
  return { formato: 'dxdiag', hallazgos: h, ignorados: ['nombre del equipo', 'identificador del equipo', 'controladores y registros de errores'] };
}

function añadirDiscos(h: Hallazgo[], ds: { modelo: string; gb: number; libre: number | null; sistema: boolean; donde: string }[]) {
  ds.forEach((d, i) => {
    const { tipo, seguro } = tipoDisco(d.modelo); const nombre = d.modelo.replace(/^NVMe\s+/i, '').replace(/\s+(SCSI Disk Device|ATA Device)$/i, '');
    h.push({
      clave: `disco${i}`, etiqueta: 'Disco', valor: `${nombre}, ${Math.round(d.gb)} GB${tipo ? `, ${tipo}` : ''}${d.donde ? ` (${d.donde})` : ''}`,
      nota: tipo && !seguro ? 'El tipo está deducido por el nombre del modelo. Confírmalo.' : tipo ? undefined : 'No se puede saber el tipo por el nombre. Elígelo tú al revisar.',
      aplicar: (p) => { p.discos.push({ id: nuevoId(), modelo: nombre, tipo: tipo as TipoDisco, gb: Math.round(d.gb), libre: d.libre === null ? null : Math.round(d.libre), sistema: d.sistema }); },
    });
  });
}

function leerMsinfo(t: string): Lectura {
  const h: Hallazgo[] = [];
  const filas = t.split(/\r?\n/).map((l) => l.split('\t').map((c) => c.trim()));
  const val = (re: RegExp) => { for (const f of filas) if (f.length >= 2 && re.test(f[0]!) && f[1]) return f[1]!; return ''; };
  const so = val(/^(Nombre del (SO|sistema operativo)|OS Name)$/i).replace(/^Microsoft\s+/i, '');
  if (!vacio(so)) h.push({ clave: 'so', etiqueta: 'Windows', valor: so, aplicar: (p) => { p.so.nombre = so; } });
  const modo = val(/^(Modo de(l)? BIOS|BIOS Mode)$/i);
  if (modo) { const v = /uefi/i.test(modo) ? 'UEFI' : 'Heredado'; h.push({ clave: 'modo', etiqueta: 'Modo de arranque', valor: v, aplicar: (p) => { p.so.modo = v; } }); }
  const seg = val(/^(Estado de(l)? arranque seguro|Secure Boot State)$/i);
  if (seg) { const v = /desactiv|deshabil|no compatible|unsupported|\boff\b|inactiv/i.test(seg) ? 'no' : /activ|habilit|\bon\b/i.test(seg) ? 'si' : ''; if (v) h.push({ clave: 'seguro', etiqueta: 'Arranque seguro', valor: v === 'si' ? 'Activado' : 'Desactivado', aplicar: (p) => { p.so.arranqueSeguro = v; } }); }
  const cpu = limpiarCpu(val(/^(Procesador|Processor)$/i));
  if (!vacio(cpu)) h.push({ clave: 'cpu', etiqueta: 'Procesador', valor: cpu, aplicar: (p) => { p.cpu.modelo = cpu; } });
  const fab = val(/^(Fabricante de (la )?placa base|BaseBoard Manufacturer)$/i), prod = val(/^(Producto de (la )?placa base|BaseBoard Product)$/i);
  if (!vacio(prod)) {
    const marca = vacio(fab) ? '' : fab.replace(/,?\s*(Co\.?,?\s*Ltd\.?|Inc\.?|Corporation|International|Technology|COMPUTER)\b\.?/gi, '').replace(/[.,]+\s*$/, '').trim();
    const v = `${marca} ${prod}`.trim(); h.push({ clave: 'placa', etiqueta: 'Placa base', valor: v, aplicar: (p) => { p.placa.modelo = v; } });
  }
  const ram = numero(val(/^(Memoria física instalada.*|Installed Physical Memory.*)$/i));
  if (ram) { const gb = Math.round(ram); h.push({ clave: 'ram', etiqueta: 'Memoria RAM', valor: `${gb} GB`, aplicar: (p) => { p.ram.gb = gb; } }); }

  const seccion = (re: RegExp) => { const i = filas.findIndex((f) => re.test(f[0] ?? '')); if (i < 0) return []; const j = filas.findIndex((f, k) => k > i && /^\[.*\]$/.test(f[0] ?? '')); return filas.slice(i + 1, j < 0 ? undefined : j); };
  const pant = seccion(/^\[(Pantalla|Display)\]$/i);
  const nombres = pant.filter((f) => /^(Nombre|Name)$/i.test(f[0]!) && f[1]).map((f) => limpiarGpu(f[1]!)).sort((a, b) => Number(esIntegrada(a)) - Number(esIntegrada(b)));
  if (nombres.length) h.push({ clave: 'gpu', etiqueta: 'Tarjeta gráfica', valor: nombres[0]!, nota: nombres.length > 1 ? `También aparece ${nombres.slice(1).join(' y ')}.` : undefined, aplicar: (p) => { p.gpu.modelo = nombres[0]!; } });
  const ds: { modelo: string; gb: number; libre: null; sistema: boolean; donde: string }[] = []; let actual = '';
  for (const f of seccion(/^\[(Discos|Disks)\]$/i)) {
    if (/^(Modelo|Model)$/i.test(f[0]!) && f[1]) actual = f[1]!;
    if (/^(Tamaño|Size)$/i.test(f[0]!) && f[1] && actual) { const n = numero(f[1]!.split('(')[0]!); const u = /TB/i.test(f[1]!.split('(')[0]!) ? 1024 : 1; if (n) ds.push({ modelo: actual, gb: n * u, libre: null, sistema: false, donde: '' }); actual = ''; }
  }
  añadirDiscos(h, ds);
  return { formato: 'msinfo32', hallazgos: h, ignorados: ['nombre del equipo', 'nombre de usuario', 'programas, servicios y conexiones de red'] };
}

export function aplicarHallazgos(pc: PC, hs: Hallazgo[]): PC {
  const p = structuredClone(pc);
  if (hs.some((x) => x.clave.startsWith('disco'))) p.discos = [];
  for (const x of hs) x.aplicar(p);
  if (p.discos.length === 1) p.discos[0]!.sistema = true;
  return p;
}
