import type { PC } from './tipos.ts';
import { esIntegrada, identificarCpu } from './piezas.ts';

export interface Consejo { id: string; titulo: string; porque: string; antes: string; coste: 'gratis' | 'pieza'; peso: number; guia?: string }

export const USOS = ['Navegar y ofimática', 'Estudiar', 'Jugar', 'Editar foto o vídeo', 'Transmitir en directo', 'Programar'] as const;

/** Ordena qué mirar primero en un PC concreto. Lo gratis siempre va antes que comprar. */
export function consejos(pc: PC): Consejo[] {
  const c: Consejo[] = []; const juega = pc.usos.some((u) => /Jugar|directo/.test(u)), edita = pc.usos.some((u) => /Editar/.test(u));
  const sis = pc.discos.find((d) => d.sistema) ?? (pc.discos.length === 1 ? pc.discos[0] : undefined); const cpu = identificarCpu(pc.cpu.modelo);
  const { hz, hzActual } = pc.monitor;
  if (hz && hzActual && hzActual < hz - 5) c.push({ id: 'hz', titulo: `Pon el monitor a ${hz} Hz`, porque: `Windows lo está usando a ${hzActual} Hz. Has pagado por ${hz} y no los ves.`, antes: 'Se cambia en Configuración, Sistema, Pantalla, Pantalla avanzada. Si no aparece la opción, prueba con otro cable.', coste: 'gratis', peso: 100, guia: 'hercios' });
  if (sis?.gb && sis.libre !== null && sis.libre / sis.gb < 0.12) c.push({ id: 'espacio', titulo: 'Libera espacio en el disco de Windows', porque: `Quedan ${sis.libre} GB de ${sis.gb}. Con el disco casi lleno, Windows va peor y las actualizaciones fallan.`, antes: 'Usa las recomendaciones de limpieza del propio Windows. No instales limpiadores.', coste: 'gratis', peso: 95, guia: 'liberar-espacio' });
  c.push({ id: 'inicio', titulo: 'Revisa qué arranca con Windows', porque: 'Es la causa más barata de un arranque lento, y se arregla en dos minutos.', antes: 'Administrador de tareas, Aplicaciones de inicio. Desactiva lo que no necesites al encender.', coste: 'gratis', peso: 60, guia: 'acelerar-arranque' });
  if (sis?.tipo === 'HDD') c.push({ id: 'ssd', titulo: 'Pasa Windows a un SSD', porque: 'Tu sistema está en un disco duro mecánico. En un equipo que por lo demás funciona, es el cambio que más se nota al encender y al abrir programas.', antes: 'Abre el Administrador de tareas cuando vaya lento. Si el disco está cerca del 100 % y el resto no, el cuello es ese.', coste: 'pieza', peso: 90, guia: 'ssd-o-hdd' });
  else if (sis && !sis.tipo) c.push({ id: 'tipo-disco', titulo: 'Averigua si tu Windows está en un SSD o en un disco duro', porque: 'Es el dato que más cambia lo que conviene hacer.', antes: 'Lo dice el Administrador de tareas, pestaña Rendimiento.', coste: 'gratis', peso: 85, guia: 'ssd-o-hdd' });
  if (!sis && pc.discos.length > 1) c.push({ id: 'cual', titulo: 'Averigua en qué disco está Windows', porque: `Tienes ${pc.discos.length} discos. Si Windows está en el más lento, moverlo cambia el equipo entero; si ya está en un SSD, no hay nada que comprar ahí.`, antes: 'Administrador de tareas, Rendimiento. El disco que lleva la C: es el de Windows. Márcalo en tu ficha.', coste: 'gratis', peso: 84, guia: 'ssd-o-hdd' });
  if (pc.ram.gb !== null) {
    const min = juega || edita ? 16 : 8;
    if (pc.ram.gb < min) c.push({ id: 'ram', titulo: `Sube a ${min} GB de memoria`, porque: `Tienes ${pc.ram.gb} GB${juega || edita ? ' y juegas o editas' : ''}. Cuando se llena, Windows usa el disco como si fuera memoria y todo se arrastra.`, antes: 'Compruébalo primero: con tus programas abiertos, mira en el Administrador de tareas si la memoria pasa del 85 %.', coste: 'pieza', peso: pc.ram.gb <= 4 ? 92 : 75, guia: 'comprobar-ram' });
    else if (pc.ram.gb >= 16) c.push({ id: 'ram-no', titulo: 'No compres más memoria todavía', porque: `Con ${pc.ram.gb} GB, más memoria solo ayuda si la llenas. A finales de 2026 la memoria está muy cara.`, antes: 'Juega o trabaja media hora y mira el pico de uso. Si no pasa del 85 %, el dinero rinde más en otra pieza.', coste: 'gratis', peso: 30, guia: 'comprobar-ram' });
    if (pc.ram.modulos === 1 && pc.tipo !== 'portatil') c.push({ id: 'canal', titulo: 'Tienes un solo módulo de memoria', porque: 'Con dos módulos iguales el procesador lee por dos caminos a la vez. Se nota sobre todo con gráfica integrada y en juegos.', antes: 'Mira en el manual de la placa en qué ranuras van los dos módulos. Suelen ser la segunda y la cuarta.', coste: 'pieza', peso: 50, guia: 'comprobar-ram' });
  }
  if (juega && pc.gpu.modelo && esIntegrada(pc.gpu.modelo)) c.push({ id: 'gpu', titulo: 'Para jugar, lo que te limita es la gráfica', porque: 'Usas la gráfica integrada en el procesador, que comparte la memoria del equipo.', antes: pc.tipo === 'portatil' ? 'En un portátil no se puede cambiar. Baja resolución y sombras antes que nada.' : 'Antes de comprar una, mide la caja y mira la fuente en el apartado Mejorar.', coste: 'pieza', peso: 80 });
  else if (juega && pc.gpu.vram !== null && pc.gpu.vram <= 4) c.push({ id: 'vram', titulo: 'Baja las texturas antes de cambiar de gráfica', porque: `Tu gráfica tiene ${pc.gpu.vram} GB de memoria propia. En juegos actuales se llena con texturas altas y aparecen tirones.`, antes: 'Prueba texturas en medio y sombras en bajo. Si va fluido, te has ahorrado la compra.', coste: 'gratis', peso: 70 });
  if (cpu?.w11 === 'no' && /10/.test(pc.so.nombre)) c.push({ id: 'esu', titulo: 'Apúntate a los parches de Windows 10', porque: 'Tu procesador no está en la lista de Windows 11. Microsoft mantiene los parches de seguridad de Windows 10 hasta el 12 de octubre de 2027, pero hay que inscribirse.', antes: 'Configuración, Actualización y seguridad, Windows Update. En Europa es gratis si usas una cuenta de Microsoft.', coste: 'gratis', peso: 88, guia: 'windows-10-parches' });
  // Lo gratuito gana 15 puntos: a igualdad de efecto, se prueba antes de gastar.
  const valor = (x: Consejo) => x.peso + (x.coste === 'gratis' ? 15 : 0);
  return c.sort((a, b) => valor(b) - valor(a));
}

/** Porcentaje de datos útiles que ya están rellenos, para animar a completar sin exigirlo. */
export function completo(pc: PC): { hechos: number; total: number; faltan: string[] } {
  const d: [string, boolean][] = [
    ['Procesador', !!pc.cpu.modelo], ['Tarjeta gráfica', !!pc.gpu.modelo], ['Memoria RAM', pc.ram.gb !== null], ['Tipo de memoria', !!pc.ram.tipo], ['Placa base', !!pc.placa.modelo],
    ['Discos', pc.discos.length > 0 && pc.discos.every((x) => !!x.tipo)], ['Fuente de alimentación', !!pc.fuente.modelo || pc.fuente.w !== null], ['Monitor', !!pc.monitor.modelo || pc.monitor.hz !== null], ['Windows', !!pc.so.nombre], ['TPM', !!pc.so.tpm],
  ];
  if (pc.tipo === 'portatil') { const i = d.findIndex((x) => x[0] === 'Fuente de alimentación'); d.splice(i, 1); }
  return { hechos: d.filter((x) => x[1]).length, total: d.length, faltan: d.filter((x) => !x[1]).map((x) => x[0]) };
}
