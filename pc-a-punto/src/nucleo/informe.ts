import { tam } from './tipos.ts';
import type { Comprobacion, PC, Plan } from './tipos.ts';
import { completo, consejos } from './consejos.ts';
import { identificarCpu } from './piezas.ts';

export interface Bloque { id: string; titulo: string; filas: [string, string][] }
const junta = (...x: (string | number | boolean | null | undefined)[]) => x.filter(Boolean).join(', ');

export function bloquesPc(p: PC, venta = false): Bloque[] {
  const cpu = identificarCpu(p.cpu.modelo);
  const f = (l: [string, string | false | null][]): [string, string][] => l.filter((x): x is [string, string] => !!x[1]);
  const b: Bloque[] = [
    { id: 'equipo', titulo: 'Equipo', filas: f([['Procesador', p.cpu.modelo], ['Generación', !venta && cpu?.texto ? cpu.texto : ''], ['Tarjeta gráfica', junta(p.gpu.modelo, p.gpu.vram && `${p.gpu.vram} GB`)], ['Memoria RAM', p.ram.gb !== null && junta(`${p.ram.gb} GB`, p.ram.tipo, p.ram.modulos && `${p.ram.modulos} ${p.ram.modulos === 1 ? 'módulo' : 'módulos'}`, p.ram.mhz && `${p.ram.mhz} MT/s`)], ['Placa base', p.placa.modelo], ['Fuente', junta(p.fuente.modelo, p.fuente.w && `${p.fuente.w} W`)], ['Refrigeración', p.refrigeracion.modelo], ['Caja', p.caja.modelo], ['Monitor', junta(p.monitor.modelo, p.monitor.resolucion, p.monitor.hz && `${p.monitor.hz} Hz`)], ['Periféricos', p.perifericos]]) },
    { id: 'discos', titulo: 'Almacenamiento', filas: p.discos.map((d, i): [string, string] => [`Disco ${i + 1}`, junta(d.modelo, d.tipo, d.gb && tam(d.gb), !venta && d.libre !== null && `${d.libre} GB libres`, !venta && d.sistema && 'con Windows') || 'Sin datos']) },
    { id: 'windows', titulo: 'Windows', filas: f([['Versión', p.so.nombre], ['Modo de arranque', p.so.modo], ['TPM', p.so.tpm === 'no' ? 'No aparece' : p.so.tpm], ['Arranque seguro', p.so.arranqueSeguro === 'si' ? 'Activado' : p.so.arranqueSeguro === 'no' ? 'Desactivado' : '']]) },
  ];
  return b.filter((x) => x.filas.length);
}
/** Texto plano para pegar en un foro o en un mensaje. No lleva nombre del equipo ni notas. */
export function textoPc(p: PC): string {
  const l = bloquesPc(p, true).flatMap((b) => b.filas.map(([a, v]) => `${a}: ${v}`)); const uso = p.usos.length ? [`Uso: ${p.usos.join(', ')}`] : [];
  const faltan = completo(p).faltan; return [...l, ...uso, ...(faltan.length ? [`No sé: ${faltan.join(', ').toLowerCase()}`] : [])].join('\n');
}
export const mejoras = (p: PC) => consejos(p).slice(0, 5);
export function totalPlan(pl: Plan) { const v = pl.deseos.filter((d) => !d.comprado); return { total: v.reduce((s, d) => s + (d.precio ?? 0), 0), sinPrecio: v.filter((d) => d.precio === null).length, gastado: pl.deseos.filter((d) => d.comprado).reduce((s, d) => s + (d.precio ?? 0), 0) }; }
export type { Comprobacion };
