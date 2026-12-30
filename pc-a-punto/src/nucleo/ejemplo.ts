import type { PC } from './tipos.ts';
import { pcVacio } from './tipos.ts';
/** Equipo de ejemplo y perfil de pruebas. Lo que no se sabe se deja en blanco a propósito. */
export function pcEjemplo(): PC {
  const p = pcVacio('PC de ejemplo');
  p.tipo = 'sobremesa'; p.cpu.modelo = 'Intel Core i5-9600K'; p.gpu = { modelo: 'NVIDIA GeForce GTX 1650', vram: 4 };
  p.ram = { gb: 16, tipo: '', modulos: null, ranuras: null, mhz: null };
  p.placa = { modelo: 'MSI MPG Z390 GAMING PLUS', m2: '', m2Libres: null, sataLibres: null };
  p.discos = [
    { id: 'd1', modelo: 'Kingston A400', tipo: 'SSD SATA', gb: 240, libre: null, sistema: false },
    { id: 'd2', modelo: 'Kioxia Exceria G2', tipo: 'SSD NVMe', gb: 1000, libre: null, sistema: false },
    { id: 'd3', modelo: 'Seagate ST1000DM003', tipo: 'HDD', gb: 1000, libre: null, sistema: false },
  ];
  p.monitor = { modelo: 'AOC 27"', pulgadas: 27, resolucion: '', hz: 240, hzActual: null };
  p.so.nombre = 'Windows 10 Pro'; p.usos = ['Jugar'];
  return p;
}
