/** Precios vistos en una fecha concreta. Son una orientación con caducidad, no una oferta. */
export interface Referencia { que: string; desde: number; hasta: number; fecha: string; donde: string }
export const REFERENCIAS: Record<'ram' | 'ssd', Referencia> = {
  ram: { que: '16 GB de memoria DDR4', desde: 119, hasta: 166, fecha: '2026-12-27', donde: 'tiendas españolas' },
  ssd: { que: 'un SSD NVMe de 1 TB', desde: 129, hasta: 142, fecha: '2026-12-27', donde: 'tiendas españolas' },
};
export const referencia = (id: string): Referencia | null => (id === 'ram' || id === 'canal' ? REFERENCIAS.ram : id === 'ssd' ? REFERENCIAS.ssd : null);
