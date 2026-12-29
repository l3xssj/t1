export type TipoDisco = '' | 'HDD' | 'SSD SATA' | 'SSD NVMe';
export type TipoRam = '' | 'DDR3' | 'DDR4' | 'DDR5';
export type RanuraM2 = '' | 'no' | 'nvme' | 'sata' | 'ambos';
export type SiNo = '' | 'si' | 'no';

export interface Disco { id: string; modelo: string; tipo: TipoDisco; gb: number | null; libre: number | null; sistema: boolean }

export interface PC {
  id: string; nombre: string; tipo: '' | 'sobremesa' | 'portatil';
  cpu: { modelo: string };
  gpu: { modelo: string; vram: number | null };
  ram: { gb: number | null; tipo: TipoRam; modulos: number | null; ranuras: number | null; mhz: number | null };
  placa: { modelo: string; m2: RanuraM2; m2Libres: number | null; sataLibres: number | null };
  discos: Disco[];
  fuente: { modelo: string; w: number | null };
  refrigeracion: { modelo: string };
  caja: { modelo: string; largoGpu: number | null };
  monitor: { modelo: string; pulgadas: number | null; resolucion: string; hz: number | null; hzActual: number | null };
  so: { nombre: string; modo: '' | 'UEFI' | 'Heredado'; arranqueSeguro: SiNo; tpm: '' | '2.0' | '1.2' | 'no' };
  perifericos: string; notas: string; usos: string[];
  metas: { presupuesto: number | null; juegos: string; objetivo: string };
  creado: string; actualizado: string;
}

export interface Deseo { id: string; pieza: string; precio: number | null; enlace: string; prioridad: 1 | 2 | 3; motivo: string; comprado: boolean }
export interface Tarea { id: string; texto: string; hecha: boolean }
export interface Suceso { fecha: string; texto: string }
export interface Plan { objetivo: string; presupuesto: number | null; deseos: Deseo[]; tareas: Tarea[]; historial: Suceso[] }
export interface Comprobacion { fecha: string; tema: string; resultado: string; hechos: string[] }

export interface Datos { version: 1; activo: string; pcs: PC[]; planes: Record<string, Plan>; comprobaciones: Record<string, Comprobacion[]> }

export const nuevoId = () => Math.random().toString(36).slice(2, 10);
/** 1000 GB se lee «1 TB». Los tamaños que da Windows (953, 931) se dejan como están. */
export const tam = (gb: number) => (gb >= 1000 && gb % 250 === 0 ? `${String(gb / 1000).replace('.', ',')} TB` : `${gb} GB`);
export const hoy = () => new Date().toISOString().slice(0, 10);

export function pcVacio(nombre = 'Mi PC'): PC {
  return {
    id: nuevoId(), nombre, tipo: '', cpu: { modelo: '' }, gpu: { modelo: '', vram: null },
    ram: { gb: null, tipo: '', modulos: null, ranuras: null, mhz: null },
    placa: { modelo: '', m2: '', m2Libres: null, sataLibres: null }, discos: [],
    fuente: { modelo: '', w: null }, refrigeracion: { modelo: '' }, caja: { modelo: '', largoGpu: null },
    monitor: { modelo: '', pulgadas: null, resolucion: '', hz: null, hzActual: null },
    so: { nombre: '', modo: '', arranqueSeguro: '', tpm: '' }, perifericos: '', notas: '', usos: [], metas: { presupuesto: null, juegos: '', objetivo: '' },
    creado: hoy(), actualizado: hoy(),
  };
}
export const planVacio = (): Plan => ({ objetivo: '', presupuesto: null, deseos: [], tareas: [], historial: [] });
export function datosVacios(): Datos {
  const pc = pcVacio();
  return { version: 1, activo: pc.id, pcs: [pc], planes: {}, comprobaciones: {} };
}

/** Rellena huecos y descarta campos extraños de una copia de seguridad que puede venir de cualquier sitio. */
export function sanear(x: unknown): Datos | null {
  if (!x || typeof x !== 'object') return null;
  const d = x as Partial<Datos>;
  if (d.version !== 1 || !Array.isArray(d.pcs) || !d.pcs.length) return null;
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null);
  const txt = (v: unknown, max = 300) => (typeof v === 'string' ? v.slice(0, max) : '');
  const uno = <T extends string>(v: unknown, de: readonly T[]): T => (de.includes(v as T) ? (v as T) : de[0]!);
  const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {});
  const lista = (v: unknown): unknown[] => (Array.isArray(v) ? v.slice(0, 500) : []);
  const pcs = d.pcs.slice(0, 100).map((p0): PC => {
    const p = obj(p0), b = pcVacio();
    const cpu = obj(p.cpu), gpu = obj(p.gpu), ram = obj(p.ram), pl = obj(p.placa), f = obj(p.fuente), r = obj(p.refrigeracion), c = obj(p.caja), m = obj(p.monitor), so = obj(p.so), me = obj(p.metas);
    return {
      ...b, id: txt(p.id, 40) || b.id, nombre: txt(p.nombre, 60) || 'Mi PC', tipo: uno(p.tipo, ['', 'sobremesa', 'portatil'] as const),
      cpu: { modelo: txt(cpu.modelo) }, gpu: { modelo: txt(gpu.modelo), vram: num(gpu.vram) },
      ram: { gb: num(ram.gb), tipo: uno(ram.tipo, ['', 'DDR3', 'DDR4', 'DDR5'] as const), modulos: num(ram.modulos), ranuras: num(ram.ranuras), mhz: num(ram.mhz) },
      placa: { modelo: txt(pl.modelo), m2: uno(pl.m2, ['', 'no', 'nvme', 'sata', 'ambos'] as const), m2Libres: num(pl.m2Libres), sataLibres: num(pl.sataLibres) },
      discos: lista(p.discos).slice(0, 20).map((q) => { const y = obj(q); return { id: txt(y.id, 40) || nuevoId(), modelo: txt(y.modelo), tipo: uno(y.tipo, ['', 'HDD', 'SSD SATA', 'SSD NVMe'] as const), gb: num(y.gb), libre: num(y.libre), sistema: y.sistema === true }; }),
      fuente: { modelo: txt(f.modelo), w: num(f.w) }, refrigeracion: { modelo: txt(r.modelo) }, caja: { modelo: txt(c.modelo), largoGpu: num(c.largoGpu) },
      monitor: { modelo: txt(m.modelo), pulgadas: num(m.pulgadas), resolucion: txt(m.resolucion, 40), hz: num(m.hz), hzActual: num(m.hzActual) },
      so: { nombre: txt(so.nombre), modo: uno(so.modo, ['', 'UEFI', 'Heredado'] as const), arranqueSeguro: uno(so.arranqueSeguro, ['', 'si', 'no'] as const), tpm: uno(so.tpm, ['', '2.0', '1.2', 'no'] as const) },
      perifericos: txt(p.perifericos, 1000), notas: txt(p.notas, 4000), usos: lista(p.usos).map((u) => txt(u, 40)).filter(Boolean).slice(0, 12),
      metas: { presupuesto: num(me.presupuesto), juegos: txt(me.juegos), objetivo: txt(me.objetivo, 500) },
      creado: txt(p.creado, 10) || hoy(), actualizado: txt(p.actualizado, 10) || hoy(),
    };
  });
  const planes: Datos['planes'] = {}, comprobaciones: Datos['comprobaciones'] = {};
  for (const p of pcs) {
    const q = obj(obj(d.planes)[p.id]);
    if (Object.keys(q).length) planes[p.id] = {
      objetivo: txt(q.objetivo, 1000), presupuesto: num(q.presupuesto),
      deseos: lista(q.deseos).map((z) => { const y = obj(z), pr = num(y.prioridad); const u = txt(y.enlace, 500); return { id: txt(y.id, 40) || nuevoId(), pieza: txt(y.pieza), precio: num(y.precio), enlace: /^https?:\/\//i.test(u) ? u : '', prioridad: (pr === 1 || pr === 3 ? pr : 2) as 1 | 2 | 3, motivo: txt(y.motivo, 500), comprado: y.comprado === true }; }),
      tareas: lista(q.tareas).map((z) => { const y = obj(z); return { id: txt(y.id, 40) || nuevoId(), texto: txt(y.texto), hecha: y.hecha === true }; }),
      historial: lista(q.historial).map((z) => { const y = obj(z); return { fecha: txt(y.fecha, 10), texto: txt(y.texto) }; }),
    };
    const cs = lista(obj(d.comprobaciones)[p.id]).map((z) => { const y = obj(z); return { fecha: txt(y.fecha, 10), tema: txt(y.tema), resultado: txt(y.resultado, 1000), hechos: lista(y.hechos).map((h) => txt(h)) }; });
    if (cs.length) comprobaciones[p.id] = cs;
  }
  return { version: 1, activo: pcs.some((p) => p.id === d.activo) ? d.activo! : pcs[0]!.id, pcs, planes, comprobaciones };
}
