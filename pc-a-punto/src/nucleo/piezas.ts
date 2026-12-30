import type { TipoDisco, TipoRam, RanuraM2 } from './tipos.ts';

/** Limpia el nombre comercial que escriben Windows y DxDiag. */
export function limpiarCpu(s: string): string {
  return s.replace(/\((R|TM|tm|r)\)/g, '').replace(/^\s*\d+th Gen\s+/i, '').replace(/\(\d+ CPUs?\).*$/i, '')
    .replace(/\s+@\s*[\d.,]+\s*GHz.*$/i, '').replace(/\s+\d+-Core Processor.*$/i, '').replace(/\s+with Radeon.*$/i, '')
    .replace(/\bCPU\b/g, '').replace(/,\s*~.*$/, '').replace(/\s+/g, ' ').trim();
}
export const limpiarGpu = (s: string) => s.replace(/\((R|TM|tm|r)\)/g, '').replace(/\s+/g, ' ').trim();
export const esIntegrada = (s: string) => /\b(U?HD|Iris)\b.*Graphics|Intel.*(U?HD|Iris)|Radeon Graphics$|Radeon Vega|Radeon \d{3}M\b|Basic (Display|Render)|Vega \d+ Graphics/i.test(limpiarGpu(s));

export interface InfoCpu {
  marca: 'Intel' | 'AMD' | ''; texto: string; gen: number | null; portatil: boolean; zocalo: string; ram: TipoRam[];
  /** Según la generación y las listas publicadas por Microsoft. Nunca sustituye a la app oficial. */
  w11: 'si' | 'no' | 'duda';
}

export function identificarCpu(modelo: string): InfoCpu | null {
  const m = limpiarCpu(modelo);
  if (!m) return null;
  const base: InfoCpu = { marca: '', texto: '', gen: null, portatil: false, zocalo: '', ram: [], w11: 'duda' };
  let r = m.match(/\bUltra\s+([3579])\s+(?:PRO\s+)?(\d{3})([A-Z]*)/i);
  if (r) {
    const sobremesa = /^2\d\d$/.test(r[2]!) && /^(K|KF|F|T|)$/i.test(r[3]!) && !/[VHU]/i.test(r[3]!);
    return { ...base, marca: 'Intel', texto: `Intel Core Ultra (serie ${r[2]![0]}00)`, gen: 15, portatil: !sobremesa, zocalo: sobremesa ? 'LGA1851' : '', ram: ['DDR5'], w11: 'si' };
  }
  r = m.match(/\bi([3579])[-\s]?(\d{4,5})\s?([A-Z]{0,2}\d?)\b/i);
  if (r) {
    const n = r[2]!, suf = r[3]!.toUpperCase();
    const gen = n.length === 5 || n[0] === '1' ? Number(n.slice(0, 2)) : Number(n[0]);
    const portatil = /^(U|H|HQ|HK|HX|HS|P|Y|M|MQ|MX|G\d|QM)$/.test(suf) || (n.length === 4 && n[0] === '1');
    const extrema = /^X/.test(suf) || (n.length === 4 && /^[34567]9[0-9]0$/.test(n) && suf === 'X');
    let zocalo = '', ram: TipoRam[] = [];
    if (!portatil && !extrema) {
      if (gen === 2 || gen === 3) { zocalo = 'LGA1155'; ram = ['DDR3']; }
      else if (gen === 4 || gen === 5) { zocalo = 'LGA1150'; ram = ['DDR3']; }
      else if (gen === 6 || gen === 7) { zocalo = 'LGA1151 (series 100 y 200)'; ram = ['DDR4', 'DDR3']; }
      else if (gen === 8 || gen === 9) { zocalo = 'LGA1151 (serie 300)'; ram = ['DDR4']; }
      else if (gen === 10 || gen === 11) { zocalo = 'LGA1200'; ram = ['DDR4']; }
      else if (gen >= 12 && gen <= 14) { zocalo = 'LGA1700'; ram = ['DDR4', 'DDR5']; }
    }
    return { ...base, marca: 'Intel', texto: `Intel Core de ${gen}.ª generación`, gen, portatil, zocalo, ram, w11: gen >= 8 ? 'si' : gen === 7 ? 'duda' : 'no' };
  }
  if (/\bCore\s+[3579]\s+\d{3}/i.test(m)) return { ...base, marca: 'Intel', texto: 'Intel Core (nombre nuevo)', portatil: true, w11: 'si' };
  if (/Core\s*2|Pentium\s*(4|D|Dual)/i.test(m)) return { ...base, marca: 'Intel', texto: 'Intel anterior a los Core i', w11: 'no' };
  if (/Ryzen\s+AI/i.test(m)) return { ...base, marca: 'AMD', texto: 'AMD Ryzen AI', portatil: true, ram: ['DDR5'], w11: 'si' };
  r = m.match(/Ryzen\s+(?:Threadripper\s+)?(?:[3579]\s+)?(?:PRO\s+)?(\d)(\d{3})\s?([A-Z0-9]*)/i);
  if (r) {
    const serie = Number(r[1]), suf = r[3]!.toUpperCase(), tr = /Threadripper/i.test(m);
    const portatil = /^(U|H|HS|HX|HX3D|C|E)$/.test(suf);
    const sobremesa = !portatil && !tr;
    const zocalo = !sobremesa ? '' : serie <= 5 ? 'AM4' : serie >= 7 ? 'AM5' : '';
    const w11 = serie >= 3 ? 'si' : serie === 1 ? 'no' : /^(G|GE|U|H)$/.test(suf) ? 'no' : 'si';
    return { ...base, marca: 'AMD', texto: `AMD Ryzen serie ${serie}000`, gen: serie, portatil, zocalo, ram: zocalo === 'AM4' ? ['DDR4'] : zocalo === 'AM5' ? ['DDR5'] : [], w11 };
  }
  if (/\bFX[-\s]?\d{4}|Phenom|Athlon\s*(II|64|X[24])/i.test(m)) return { ...base, marca: 'AMD', texto: 'AMD anterior a Ryzen', ram: ['DDR3'], w11: 'no' };
  return { ...base, marca: /intel|xeon|celeron|pentium/i.test(m) ? 'Intel' : /amd|athlon/i.test(m) ? 'AMD' : '', texto: '' };
}

/** Deduce el tipo de disco por el nombre del modelo. `seguro` solo es cierto cuando el propio nombre lo dice. */
export function tipoDisco(modelo: string): { tipo: TipoDisco; seguro: boolean } {
  const m = modelo.toUpperCase();
  if (/\bNVME\b/.test(m)) return { tipo: 'SSD NVMe', seguro: true };
  if (/\bST\d{3,5}(DM|LM|VX|NM|DX|VN|NT)\d{3}|\bWDC?\s+WD\d{2,3}[A-Z]{3,4}\b|\bTOSHIBA\s+(DT|MQ|HDW|MG|MK)|\bHGST\b|\bHITACHI\b|\bHTS\d{6}/.test(m)) return { tipo: 'HDD', seguro: false };
  if (/SA400S37|\bCT\d{3,4}(MX|BX)\d{3}SSD1|SSD (8[4567]0|7[0-9]0|860|870)|\bSDSSD|\bWDS\d{3}[A-Z0-9]*A\b|\bTS\d+GSSD/.test(m)) return { tipo: 'SSD SATA', seguro: false };
  if (/EXCERIA|SSD 9[5678]0|SSD 990|SNV\d?S|SKC\d{4}|\bCT\d{3,4}P\d|WD(S| )?_?BLACK SN|\bSN[5-8]\d0\b|MZVL|MZVM|MZVP|HFM\d|KXG\d|MP[5-7]\d\d/.test(m)) return { tipo: 'SSD NVMe', seguro: false };
  if (/\bSSD\b/.test(m)) return { tipo: '', seguro: false };
  return { tipo: '', seguro: false };
}

/** Placas cuyos datos se han leído en la documentación del fabricante. Se amplía solo con fuente. */
export const PLACAS: { re: RegExp; nombre: string; m2: RanuraM2; ranurasM2: number; sata: number; ram: TipoRam; ramMax: number; zocalo: string; nota: string; fuente: string }[] = [
  {
    re: /MPG\s*Z390\s*GAMING\s*PLUS/i, nombre: 'MSI MPG Z390 GAMING PLUS', m2: 'ambos', ranurasM2: 2, sata: 6, ram: 'DDR4', ramMax: 128, zocalo: 'LGA1151 (serie 300)',
    nota: 'Con un SSD M.2 SATA en la ranura M2_1 deja de funcionar el puerto SATA2. Con cualquier SSD en la ranura M2_2 dejan de funcionar los puertos SATA5 y SATA6.',
    fuente: 'msi-z390',
  },
];
export const buscarPlaca = (modelo: string) => PLACAS.find((p) => p.re.test(modelo)) ?? null;
