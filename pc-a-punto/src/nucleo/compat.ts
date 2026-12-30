import type { PC, TipoRam } from './tipos.ts';
import { buscarPlaca, identificarCpu } from './piezas.ts';

export type Nivel = 'comprobada' | 'probable' | 'desconocida' | 'incompatible';
export interface Veredicto { nivel: Nivel; titulo: string; motivos: string[]; faltan: string[]; pasos: string[]; fuentes: string[]; guias: string[] }
export type Pieza =
  | { tipo: 'ssd-sata' | 'hdd' } | { tipo: 'ssd-nvme' } | { tipo: 'ssd-m2sata' }
  | { tipo: 'ram'; ram: TipoRam; gb: number | null }
  | { tipo: 'cpu'; modelo: string }
  | { tipo: 'gpu'; largo: number | null; w: number | null; conector: '' | 'si' | 'no' };

export const NOMBRE_NIVEL: Record<Nivel, string> = { comprobada: 'Compatibilidad comprobada', probable: 'Compatibilidad probable', desconocida: 'No se puede saber todavía', incompatible: 'No es compatible' };

const v = (nivel: Nivel, titulo: string, x: Partial<Veredicto> = {}): Veredicto => ({ nivel, titulo, motivos: [], faltan: [], pasos: [], fuentes: [], guias: [], ...x });

export function comprobar(pc: PC, pieza: Pieza): Veredicto {
  const placa = buscarPlaca(pc.placa.modelo); const cpu = identificarCpu(pc.cpu.modelo); const portatil = pc.tipo === 'portatil';
  switch (pieza.tipo) {
    case 'ssd-sata': case 'hdd': {
      const grande = pieza.tipo === 'hdd' ? 'Los discos duros de 3,5 pulgadas no caben en un portátil.' : '';
      if (portatil) return v('desconocida', 'Depende del hueco que tenga tu portátil', { motivos: ['Algunos portátiles tienen hueco para un disco de 2,5 pulgadas y otros solo admiten M.2.', grande].filter(Boolean), faltan: ['Si tu portátil tiene hueco de 2,5 pulgadas'], pasos: ['Busca el manual de servicio de tu modelo exacto en la web del fabricante y mira el apartado de almacenamiento.'], guias: ['ssd-o-hdd'] });
      if (pc.placa.sataLibres === 0) return v('incompatible', 'No te queda ningún conector SATA libre', { motivos: ['Has indicado cero conectores SATA libres. Tendrías que quitar un disco o usar una ranura M.2.'], guias: ['identificar-nvme'] });
      if (pc.placa.sataLibres) return v('comprobada', 'Puedes conectarlo', { motivos: [`Has indicado ${pc.placa.sataLibres} ${pc.placa.sataLibres === 1 ? 'conector SATA libre' : 'conectores SATA libres'} en la placa.`, 'Todos los discos SATA usan el mismo conector.'], pasos: ['Comprueba que la fuente tiene un conector de corriente SATA sin usar y que tienes un cable de datos SATA.', 'Haz copia de seguridad antes de abrir el equipo.'], fuentes: ['kingston-m2'], guias: ['copia-seguridad', 'ssd-o-hdd'] });
      return v('probable', placa ? `Tu placa tiene ${placa.sata} puertos SATA, falta saber si queda alguno libre` : 'Lo normal es que se pueda', { motivos: [placa ? `La ${placa.nombre} tiene ${placa.sata} puertos SATA según su fabricante. ${placa.nota}` : 'Casi todos los sobremesa de los últimos quince años tienen conectores SATA.'], faltan: ['Cuántos conectores SATA libres tienes'], pasos: ['Con el equipo apagado y desenchufado, mira en la placa cuántos conectores SATA están vacíos, o consúltalo en el manual.'], fuentes: placa ? [placa.fuente] : [], guias: ['identificar-placa'] });
    }
    case 'ssd-nvme': case 'ssd-m2sata': {
      const quiere = pieza.tipo === 'ssd-nvme' ? 'NVMe' : 'SATA', clave = pieza.tipo === 'ssd-nvme' ? 'nvme' : 'sata';
      const m2 = pc.placa.m2 || (placa?.m2 ?? '');
      const origen = pc.placa.m2 ? 'Lo has indicado en la ficha de tu PC.' : placa ? `Dato del fabricante para la ${placa.nombre}. ${placa.nota}` : '';
      if (m2 === 'no') return v('incompatible', 'Tu placa no tiene ranura M.2', { motivos: [origen, 'Un SSD SATA de 2,5 pulgadas sí es una opción si tienes un conector SATA libre.'], guias: ['ssd-o-hdd'] });
      if (m2 && m2 !== 'ambos' && m2 !== clave) return v('incompatible', `Tu ranura M.2 no admite SSD ${quiere}`, { motivos: [origen, `La ranura solo acepta ${m2 === 'nvme' ? 'NVMe' : 'SATA'}. Tienen la misma forma, pero no hablan el mismo idioma.`], fuentes: ['kingston-m2'], guias: ['identificar-nvme'] });
      if (pc.placa.m2Libres === 0) return v('incompatible', 'No te queda ninguna ranura M.2 libre', { motivos: ['Has indicado cero ranuras libres. Podrías cambiar el SSD actual por otro más grande.'], guias: ['copia-seguridad'] });
      if (m2 && pc.placa.m2Libres) return v('comprobada', `Puedes instalar un SSD M.2 ${quiere}`, { motivos: [origen, `Has indicado ${pc.placa.m2Libres} ${pc.placa.m2Libres === 1 ? 'ranura libre' : 'ranuras libres'}.`], pasos: ['Mira en el manual qué largo admite la ranura. El más común es 2280: 22 mm de ancho y 80 mm de largo.', 'Mira también si al usar esa ranura se apaga algún puerto SATA.'], fuentes: ['kingston-m2', ...(placa ? [placa.fuente] : [])], guias: ['identificar-nvme', 'copia-seguridad'] });
      if (m2) return v('probable', `La placa admite SSD M.2 ${quiere}, falta saber si hay hueco`, { motivos: [origen], faltan: ['Cuántas ranuras M.2 tienes libres'], pasos: ['Con el equipo apagado y desenchufado, busca en la placa la ranura M.2. Puede estar debajo de una chapa metálica.'], fuentes: ['kingston-m2', ...(placa ? [placa.fuente] : [])], guias: ['identificar-nvme'] });
      return v('desconocida', 'Falta saber qué ranura M.2 tiene tu placa', { motivos: ['Que un SSD entre en la ranura no significa que funcione: hay ranuras M.2 solo SATA, solo NVMe y de los dos tipos.'], faltan: ['Modelo exacto de la placa base', 'Tipo de ranura M.2 que indica su manual'], pasos: ['Averigua el modelo de tu placa con la guía.', 'Busca ese modelo en la web del fabricante y abre el apartado de almacenamiento.'], fuentes: ['kingston-m2'], guias: ['identificar-placa', 'identificar-nvme'] });
    }
    case 'ram': {
      const tipos: TipoRam[] = pc.ram.tipo ? [pc.ram.tipo] : placa ? [placa.ram] : cpu?.ram ?? [];
      const seguro = !!pc.ram.tipo || !!placa;
      const comunes = { fuentes: ['kingston-ddr', 'kingston-canales'], guias: ['comprobar-ram'] };
      if (!pieza.ram) return v('desconocida', 'Elige qué tipo de memoria quieres comprar', { faltan: ['Tipo de memoria: DDR3, DDR4 o DDR5'], ...comunes });
      if (tipos.length && !tipos.includes(pieza.ram)) return v('incompatible', `Tu PC no usa ${pieza.ram}`, { motivos: [`${seguro ? 'Tu equipo usa' : 'Por tu procesador, tu equipo usa'} ${tipos.join(' o ')}. Cada generación tiene la muesca en otro sitio y no entra en la ranura.`], ...comunes });
      if (placa && pieza.gb && (pc.ram.gb ?? 0) + pieza.gb > placa.ramMax) return v('incompatible', `Pasarías del máximo de tu placa`, { motivos: [`La ${placa.nombre} admite hasta ${placa.ramMax} GB según su fabricante.`], fuentes: [placa.fuente], guias: ['comprobar-ram'] });
      const llena = pc.ram.ranuras !== null && pc.ram.modulos !== null && pc.ram.modulos >= pc.ram.ranuras;
      if (!tipos.length) return v('desconocida', 'Falta saber qué memoria usa tu PC', { faltan: ['Tipo de memoria instalada o modelo de placa base'], pasos: ['Abre el Administrador de tareas, pestaña Rendimiento, apartado Memoria.'], ...comunes });
      if (tipos.length > 1) return v('desconocida', `Tu procesador funciona con ${tipos.join(' o ')}, según la placa`, { motivos: ['Hay placas de los dos tipos para el mismo procesador. Solo el modelo de placa lo aclara.'], faltan: ['Tipo de memoria instalada o modelo de placa base'], ...comunes, guias: ['comprobar-ram', 'identificar-placa'] });
      const motivos = [`${seguro ? 'Tu equipo usa' : 'Por tu procesador, tu equipo debería usar'} ${tipos[0]}.`];
      if (portatil) motivos.push('Para un portátil el formato es SO-DIMM, más corto. Además, algunos llevan la memoria soldada y no se puede ampliar.');
      if (llena) motivos.push('Has indicado que todas las ranuras están ocupadas: tendrías que sustituir módulos, no añadirlos.');
      const faltan = [...(pc.ram.ranuras === null || pc.ram.modulos === null ? ['Cuántas ranuras tienes y cuántas están ocupadas'] : []), ...(portatil ? ['Si la memoria del portátil se puede cambiar'] : [])];
      return v(seguro && !faltan.length ? 'comprobada' : 'probable', seguro ? `${pieza.ram} es el tipo correcto` : `${pieza.ram} parece el tipo correcto`, { motivos, faltan, pasos: ['Compra módulos iguales a los que ya tienes, o un kit nuevo completo. Mezclar suele funcionar, pero nadie lo garantiza.', 'Consulta la lista de memorias probadas en la web de tu placa.'], ...comunes });
    }
    case 'cpu': {
      const nueva = identificarCpu(pieza.modelo);
      if (portatil) return v('incompatible', 'En un portátil el procesador va soldado', { motivos: ['Salvo rarezas antiguas, no se puede cambiar. Mira antes el SSD o la memoria.'], guias: ['ssd-o-hdd'] });
      if (!nueva?.zocalo) return v('desconocida', 'No reconozco ese procesador de sobremesa', { faltan: ['Modelo completo, por ejemplo «Intel Core i7-9700K»'], pasos: ['Busca el modelo en la web de Intel o AMD y compara el zócalo con el de tu placa.'] });
      const z = placa?.zocalo ?? cpu?.zocalo;
      if (!z) return v('desconocida', 'Falta saber el zócalo de tu placa', { faltan: ['Tu procesador actual o tu placa base'], guias: ['identificar-placa'] });
      if (z !== nueva.zocalo) return v('incompatible', 'Usan zócalos distintos', { motivos: [`Tu equipo usa ${z} y ese procesador necesita ${nueva.zocalo}. Tendrías que cambiar también la placa base y, quizá, la memoria.`], guias: ['identificar-placa'] });
      return v('probable', 'El zócalo coincide, falta confirmar la BIOS', { motivos: [`Los dos usan ${z}.`, 'Aun así, cada placa tiene una lista de procesadores admitidos y a veces pide una versión de BIOS concreta.'], faltan: ['Si aparece en la lista de procesadores de tu placa y con qué versión de BIOS'], pasos: ['Busca «CPU support» en la página de tu placa y localiza el procesador.', 'No actualices la BIOS sin leer las instrucciones del fabricante. Si se corta la luz a mitad, la placa puede quedar inservible.'], guias: ['identificar-placa'] });
    }
    case 'gpu': {
      if (portatil) return v('incompatible', 'En un portátil la gráfica no se cambia', { motivos: ['Va soldada en casi todos los modelos.'], guias: [] });
      const mal: string[] = [], bien: string[] = [], faltan: string[] = [];
      if (pieza.largo && pc.caja.largoGpu) (pieza.largo > pc.caja.largoGpu ? mal : bien).push(`La gráfica mide ${pieza.largo} mm y tu caja admite ${pc.caja.largoGpu} mm.`); else faltan.push(pieza.largo ? 'Largo máximo de gráfica que admite tu caja' : 'Largo de la gráfica, en milímetros');
      if (pieza.w && pc.fuente.w) (pieza.w > pc.fuente.w ? mal : bien).push(`El fabricante recomienda una fuente de ${pieza.w} W y la tuya es de ${pc.fuente.w} W.`); else faltan.push(pieza.w ? 'Potencia de tu fuente' : 'Fuente recomendada por el fabricante de la gráfica');
      if (pieza.conector === 'no') mal.push('Has indicado que tu fuente no tiene el conector de corriente que pide la gráfica.'); else if (pieza.conector === 'si') bien.push('Tu fuente tiene el conector de corriente que pide la gráfica.'); else faltan.push('Si tu fuente tiene el conector de corriente que pide la gráfica');
      const comun = { fuentes: ['corsair-cables'], pasos: ['Las tres medidas están en la página de la gráfica, en la de la caja y en la etiqueta de la fuente.', 'No uses adaptadores de corriente dudosos: un conector forzado se calienta.'], guias: ['identificar-componentes'] };
      if (mal.length) return v('incompatible', 'Hay algo que no encaja', { motivos: [...mal, ...bien], faltan, ...comun });
      if (!faltan.length) return v('comprobada', 'Largo, potencia y conector cuadran', { motivos: [...bien, 'La ranura PCI Express es compatible entre versiones: una gráfica moderna funciona en una placa anterior, a veces algo más despacio.'], ...comun });
      return bien.length ? v('probable', 'De momento encaja, pero faltan medidas', { motivos: bien, faltan, ...comun }) : v('desconocida', 'Faltan las tres medidas que deciden', { faltan, ...comun });
    }
  }
}

export interface Win11 { nivel: 'si' | 'revisar' | 'no' | 'desconocido'; titulo: string; puntos: { nombre: string; estado: 'ok' | 'mal' | 'falta'; texto: string; guia?: string }[] }

export function win11(pc: PC): Win11 {
  const cpu = identificarCpu(pc.cpu.modelo); const sis = pc.discos.find((d) => d.sistema) ?? pc.discos[0];
  const p: Win11['puntos'] = [
    { nombre: 'Procesador', estado: !cpu || cpu.w11 === 'duda' ? 'falta' : cpu.w11 === 'si' ? 'ok' : 'mal', texto: !cpu ? 'Escribe tu procesador.' : cpu.w11 === 'si' ? `${cpu.texto}: su generación está en las listas de Microsoft.` : cpu.w11 === 'no' ? `${cpu.texto || 'Este modelo'}: no está en la lista de Microsoft.` : 'No lo reconozco con seguridad. Compruébalo en la lista de Microsoft.' },
    { nombre: 'TPM 2.0', estado: pc.so.tpm === '2.0' ? 'ok' : pc.so.tpm === '1.2' || pc.so.tpm === 'no' ? 'mal' : 'falta', texto: pc.so.tpm === '2.0' ? 'Lo tienes activo.' : pc.so.tpm === 'no' ? 'No aparece. Muchas veces está, pero apagado en la BIOS.' : pc.so.tpm === '1.2' ? 'Es una versión anterior a la que se pide.' : 'Mira la versión con la guía.', guia: 'tpm' },
    { nombre: 'Arranque UEFI', estado: pc.so.modo === 'UEFI' ? 'ok' : pc.so.modo === 'Heredado' ? 'mal' : 'falta', texto: pc.so.modo === 'UEFI' ? 'Tu Windows arranca en modo UEFI.' : pc.so.modo === 'Heredado' ? 'Tu Windows arranca en modo heredado. Cambiarlo es delicado: pide ayuda.' : 'Mira la línea «Modo de BIOS» en Información del sistema.', guia: 'secure-boot' },
    { nombre: 'Memoria', estado: pc.ram.gb === null ? 'falta' : pc.ram.gb >= 4 ? 'ok' : 'mal', texto: pc.ram.gb === null ? 'Hacen falta 4 GB como mínimo.' : `Tienes ${pc.ram.gb} GB y se piden 4 GB.`, guia: 'comprobar-ram' },
    { nombre: 'Disco', estado: !sis?.gb ? 'falta' : sis.gb >= 59 ? 'ok' : 'mal', texto: !sis?.gb ? 'Hace falta un disco de 64 GB o más.' : `Tu disco de sistema es de ${sis.gb} GB y se piden 64 GB.` },
  ];
  const mal = p.filter((x) => x.estado === 'mal'), falta = p.filter((x) => x.estado === 'falta');
  if (falta.length === p.length) return { nivel: 'desconocido', titulo: 'Rellena tu ficha y te lo digo', puntos: p };
  if (p[0]!.estado === 'mal') return { nivel: 'no', titulo: 'Tu procesador no está en la lista de Windows 11', puntos: p };
  if (mal.length) return { nivel: 'revisar', titulo: 'Hay algo que revisar antes', puntos: p };
  if (falta.length) return { nivel: 'revisar', titulo: 'Va bien, pero faltan datos', puntos: p };
  return { nivel: 'si', titulo: 'Cumples lo que he podido comprobar', puntos: p };
}
