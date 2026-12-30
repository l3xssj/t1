import { tam } from '../nucleo/tipos.ts';
import type { PC } from '../nucleo/tipos.ts';
import { esc } from './marca.ts';

export type Zona = 'cpu' | 'ram' | 'gpu' | 'placa' | 'm2' | 'discos' | 'fuente' | 'monitor' | 'so' | 'perifericos';
export const ZONAS: { id: Zona; nombre: string }[] = [
  { id: 'cpu', nombre: 'Procesador' }, { id: 'gpu', nombre: 'Tarjeta gráfica' }, { id: 'ram', nombre: 'Memoria RAM' }, { id: 'placa', nombre: 'Placa base' }, { id: 'discos', nombre: 'Discos' },
  { id: 'fuente', nombre: 'Fuente, caja y refrigeración' }, { id: 'monitor', nombre: 'Monitor' }, { id: 'so', nombre: 'Windows' }, { id: 'perifericos', nombre: 'Periféricos y notas' },
];

const corta = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);
const corto = {
  cpu: (s: string) => s.replace(/^(Intel|AMD)\s+/i, ''),
  gpu: (s: string) => s.replace(/^(NVIDIA|AMD|Intel)\s+/i, ''),
  placa: (s: string) => s.replace(/^(Micro-Star|ASUSTeK|Gigabyte|ASRock|MSI|ASUS)\s+/i, ''),
};

/** Qué texto resume cada zona. Vacío significa que falta el dato. */
export function resumenZona(pc: PC, z: Zona): string {
  const nv = pc.discos.filter((d) => d.tipo === 'SSD NVMe');
  switch (z) {
    case 'cpu': return corto.cpu(pc.cpu.modelo);
    case 'gpu': return corto.gpu(pc.gpu.modelo) + (pc.gpu.modelo && pc.gpu.vram ? `, ${pc.gpu.vram} GB` : '');
    case 'ram': return pc.ram.gb === null ? '' : `${pc.ram.gb} GB ${pc.ram.tipo}`.trim();
    case 'placa': return corto.placa(pc.placa.modelo);
    case 'm2': return nv.length ? nv.map((d) => (d.gb ? tam(d.gb) : 'SSD NVMe')).join(' + ') : '';
    case 'discos': { const o = pc.discos.filter((d) => d.tipo !== 'SSD NVMe'); return o.length ? `${o.length} ${o.length === 1 ? 'disco' : 'discos'}` : nv.length ? 'Solo M.2' : ''; }
    case 'fuente': return pc.fuente.w ? `${pc.fuente.w} W` : pc.fuente.modelo;
    case 'monitor': return pc.monitor.hz ? `${pc.monitor.hz} Hz` : pc.monitor.modelo || pc.monitor.resolucion;
    case 'so': return pc.so.nombre.replace(/^(Microsoft\s+)?Windows\s+/i, '').replace(/ 64.*$/, '').replace(/ \(.*$/, '');
    case 'perifericos': return pc.perifericos;
  }
}

/**
 * El interior del PC dibujado de forma esquemática. Lo que se conoce sale lleno; lo que falta, a trazos.
 * Devuelve SVG como texto para usarlo igual en la app, en la web estática y en los vídeos.
 */
export function mapa(pc: PC, o: { sel?: Zona | ''; activo?: boolean; titulo?: string } = {}): string {
  const boton = o.activo !== false;
  const g = (z: Zona, nombre: string, dentro: string) => {
    const v = resumenZona(pc, z), hay = !!v;
    const at = boton ? ` role="button" tabindex="0" aria-label="${esc(`${nombre}: ${v || 'falta este dato'}`)}"${o.sel === z || (o.sel === 'discos' && z === 'm2') ? ' aria-pressed="true"' : ''}` : '';
    return `<g class="z ${hay ? 'hay' : 'falta'}${o.sel === z || (o.sel === 'discos' && z === 'm2') ? ' sel' : ''}" data-zona="${z === 'm2' ? 'discos' : z}" data-z="${z}"${at}>${dentro}</g>`;
  };
  const txt = (x: number, y: number, n: string, v: string, max: number, ancla = 'middle') => `<text x="${x}" y="${y}" text-anchor="${ancla}" class="n">${esc(n)}</text><text x="${x}" y="${y + 19}" text-anchor="${ancla}" class="v">${esc(v ? corta(v, max) : 'Falta')}</text>`;
  const V = (z: Zona) => resumenZona(pc, z);

  const total = pc.ram.ranuras && pc.ram.ranuras <= 4 ? pc.ram.ranuras : 4, puestos = pc.ram.modulos ?? (pc.ram.gb ? 2 : 0);
  const orden = total === 4 ? [1, 3, 0, 2] : [0, 1, 2, 3];
  const ram = Array.from({ length: total }, (_, i) => {
    const lleno = orden.indexOf(i) < puestos, x = 330 + i * 27;
    return `<rect class="${!lleno ? 'ranura' : pc.ram.modulos === null ? 'ranura quizas' : 'pieza'}" x="${x}" y="44" width="17" height="150" rx="3"/>${lleno && pc.ram.modulos !== null ? Array.from({ length: 5 }, (_, k) => `<rect class="chip" x="${x + 4}" y="${54 + k * 27}" width="9" height="18" rx="1.500"/>`).join('') : ''}<rect class="oro" x="${x}" y="196" width="17" height="4" rx="1"/>`;
  }).join('');

  const vent = (cx: number, cy: number, r: number) => `<g class="vent" style="transform-origin:${cx}px ${cy}px"><circle class="aro" cx="${cx}" cy="${cy}" r="${r}"/>${[0, 60, 120, 180, 240, 300].map((a) => `<path class="aspa" d="M${cx} ${cy} q ${r * 0.62} ${-r * 0.32} ${r * 0.82} ${r * 0.1}" transform="rotate(${a} ${cx} ${cy})"/>`).join('')}<circle class="eje" cx="${cx}" cy="${cy}" r="${r * 0.24}"/></g>`;

  const abajo = (x: number, w: number, z: Zona, n: string, max: number, dibujo: string) => g(z, n, `<rect class="caja" x="${x}" y="428" width="${w}" height="98" rx="10"/>${dibujo}${txt(x + w / 2, 492, n, V(z), max)}`);

  return `<svg class="mapa" viewBox="0 0 480 540" ${boton ? 'role="group"' : 'role="img"'} aria-label="${esc(o.titulo ?? 'Mapa de tu PC')}">
${g('placa', 'Placa base', `<rect class="pcb" x="10" y="10" width="460" height="404" rx="14"/>
<g class="pistas"><path d="M150 180v18l-14 14v36M170 180v22l-14 14v32M280 90h28l10-10M280 110h42M280 130h30l10 10M110 356h60l16 16h40M110 366h54l16 16h46M250 346v-14M264 346v-14M400 250v30l-18 18v36M412 250v36l-18 18v30M446 250v90"/></g>
<g class="taladro"><circle cx="30" cy="30" r="7"/><circle cx="450" cy="30" r="7"/><circle cx="30" cy="394" r="7"/><circle cx="450" cy="394" r="7"/></g>
<rect class="chipset" x="222" y="346" width="206" height="56" rx="6"/>${txt(325, 370, 'Placa base', V('placa'), 23)}`)}
${g('perifericos', 'Periféricos', `<g class="puertos"><rect class="fondo" x="10" y="52" width="34" height="176" rx="5"/><rect fill="#7A5BC7" x="17" y="62" width="20" height="16" rx="3"/><rect fill="#2F6FDE" x="17" y="86" width="20" height="24" rx="3"/><rect fill="#2F6FDE" x="17" y="118" width="20" height="24" rx="3"/><rect fill="#8DC63F" x="17" y="150" width="20" height="14" rx="7"/><rect fill="#E8638C" x="17" y="172" width="20" height="14" rx="7"/><rect fill="#9DB0C6" x="17" y="194" width="20" height="24" rx="3"/></g>`)}
${g('cpu', 'Procesador', `<rect class="ranura" x="98" y="40" width="190" height="148" rx="8"/><rect class="pieza" x="110" y="52" width="166" height="124" rx="6"/><path class="marca1" d="M116 58h16l-16 16z"/>${txt(193, 110, 'Procesador', V('cpu'), 19)}`)}
${g('ram', 'Memoria RAM', `<rect class="toque" x="322" y="36" width="130" height="206" rx="6"/>${ram}${txt(382, 220, 'Memoria', V('ram'), 14)}`)}
${g('m2', 'SSD M.2', `<rect class="ranura" x="64" y="212" width="220" height="34" rx="4"/>${V('m2') ? '<rect class="pieza" x="70" y="216" width="208" height="26" rx="3"/><rect class="chip" x="78" y="221" width="26" height="16" rx="2"/><rect class="chip" x="236" y="221" width="26" height="16" rx="2"/>' : ''}<text x="172" y="234" text-anchor="middle" class="v">${esc(V('m2') ? `M.2, ${corta(V('m2'), 15)}` : 'Ranura M.2')}</text>`)}
${g('gpu', 'Tarjeta gráfica', `<rect class="ranura" x="28" y="258" width="330" height="72" rx="8"/><rect class="pieza" x="34" y="262" width="318" height="62" rx="6"/>${V('gpu') ? vent(66, 293, 25) + vent(320, 293, 25) : ''}${txt(193, 289, 'Tarjeta gráfica', V('gpu'), 24)}<rect class="oro" x="70" y="330" width="150" height="5" rx="1"/>`)}
<path class="cables" d="M64 428v-14M182 428v-14M310 428v-14M422 428v-14"/>
${abajo(10, 108, 'fuente', 'Fuente', 13, '<rect class="det" x="44" y="440" width="40" height="28" rx="4"/><path class="det" d="M66 444l-7 11h10l-7 10"/>')}
${abajo(126, 108, 'discos', 'Discos', 13, `<rect class="det" x="162" y="440" width="36" height="28" rx="4"/><circle class="det" cx="180" cy="454" r="8"/><circle class="det" cx="180" cy="454" r="1.500"/>`)}
${abajo(242, 116, 'monitor', 'Monitor', 13, '<rect class="det" x="278" y="438" width="44" height="26" rx="3"/><path class="det" d="M300 464v6M290 471h20"/>')}
${abajo(366, 104, 'so', 'Windows', 13, '<path class="det" d="M404 440h12v12h-12zM420 440h12v12h-12zM404 456h12v12h-12zM420 456h12v12h-12z"/>')}
</svg>`;
}
