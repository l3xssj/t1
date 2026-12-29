import { useEffect, useRef, useState } from 'preact/hooks';
import { cambiarPc, COMPLETA, pc, avisar, datos } from './estado.ts';
import { mapa, ZONAS } from '../marca/mapa.ts';
import type { Zona } from '../marca/mapa.ts';
import { Aviso, Boton, Elegir, Icono, Numero, Texto, Titulo } from './ui.tsx';
import { completo, consejos, USOS } from '../nucleo/consejos.ts';
import { aplicarHallazgos, decodificar, leer } from '../nucleo/importar.ts';
import type { Lectura } from '../nucleo/importar.ts';
import { buscarPlaca, esIntegrada, identificarCpu, tipoDisco } from '../nucleo/piezas.ts';
import { nuevoId, tam } from '../nucleo/tipos.ts';
import type { PC, RanuraM2, SiNo, TipoDisco, TipoRam } from '../nucleo/tipos.ts';
import { pcEjemplo } from '../nucleo/ejemplo.ts';
import { termino } from '../contenido/glosario.ts';
import { TarjetaConsejo } from './mejorar.tsx';

const vacio = (p: PC) => completo(p).hechos === 0;

export function MiPc() {
  const p = pc.value, [z, setZ] = useState<Zona | ''>(''), [imp, setImp] = useState(false); const panel = useRef<HTMLDivElement>(null); const c = completo(p);
  const abrir = (n: Zona) => { setZ(n); requestAnimationFrame(() => { if (matchMedia('(max-width: 899px)').matches) panel.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); panel.current?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true }); }); };
  const pulsar = (e: Event) => { const g = (e.target as Element).closest<SVGGElement>('[data-zona]'); if (g) abrir(g.dataset.zona as Zona); };
  const primeros = vacio(p) ? [] : consejos(p).slice(0, 3);
  return <>
    <Titulo sub={vacio(p) ? 'Rellena lo que sepas. Lo que falte se queda a trazos y te digo dónde mirarlo.' : `${c.hechos} de ${c.total} datos. Pulsa una pieza para verla o cambiarla.`}>{vacio(p) ? 'Vamos a ver qué tienes dentro' : p.nombre}</Titulo>
    {vacio(p) && !imp && <div class="inicio">
      <Boton tipo="fuerte" icono="importar" onClick={() => setImp(true)}>Leer un archivo de Windows</Boton>
      <Boton icono="editar" onClick={() => abrir('cpu')}>Escribirlo a mano</Boton>
      <Boton tipo="texto" onClick={() => { const antes = datos.value; cambiarPc((q) => { const e = pcEjemplo(); Object.assign(q, e, { id: q.id }); }); avisar('Estás viendo un PC de ejemplo.', () => (datos.value = antes)); }}>Ver un ejemplo</Boton>
    </div>}
    {imp && <Importar cerrar={() => setImp(false)} />}
    <div class="taller">
      <div class="taller-mapa" onClick={pulsar} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { const g = (e.target as Element).closest('[data-zona]'); if (g) { e.preventDefault(); pulsar(e); } } }} dangerouslySetInnerHTML={{ __html: mapa(p, { sel: z }) }} />
      <div class="taller-panel" ref={panel}>
        {z ? <Ficha z={z} cerrar={() => setZ('')} /> : <div class="lista-zonas"><h2>Piezas</h2><ul>{ZONAS.map((q) => <li><button type="button" onClick={() => abrir(q.id)}><b>{q.nombre}</b><span>{resumen(p, q.id) || <em>Falta</em>}</span></button></li>)}</ul>
          {!imp && !vacio(p) && <Boton tipo="texto" icono="importar" onClick={() => setImp(true)}>Leer un archivo de Windows</Boton>}</div>}
      </div>
    </div>
    {primeros.length > 0 && <section class="bloque"><h2>Lo primero que miraría</h2><div class="consejos">{primeros.map((x, i) => <TarjetaConsejo c={x} n={i + 1} />)}</div><Boton href="#/mejorar">Ver todo en Mejorar</Boton></section>}
  </>;
}

function resumen(p: PC, z: Zona): string {
  switch (z) {
    case 'cpu': return p.cpu.modelo; case 'gpu': return [p.gpu.modelo, p.gpu.vram ? `${p.gpu.vram} GB` : ''].filter(Boolean).join(', ');
    case 'ram': return p.ram.gb === null ? '' : [`${p.ram.gb} GB`, p.ram.tipo, p.ram.modulos ? `${p.ram.modulos} ${p.ram.modulos === 1 ? 'módulo' : 'módulos'}` : ''].filter(Boolean).join(', ');
    case 'placa': return p.placa.modelo; case 'discos': return p.discos.map((d) => `${d.modelo || d.tipo || 'Disco'}${d.gb ? ` ${tam(d.gb)}` : ''}`).join(', ');
    case 'fuente': return [p.fuente.modelo, p.fuente.w ? `${p.fuente.w} W` : '', p.caja.modelo, p.refrigeracion.modelo].filter(Boolean).join(', ');
    case 'monitor': return [p.monitor.modelo, p.monitor.resolucion, p.monitor.hz ? `${p.monitor.hz} Hz` : ''].filter(Boolean).join(', ');
    case 'so': return p.so.nombre; case 'perifericos': return p.perifericos; default: return '';
  }
}

const DEF: Partial<Record<Zona, string>> = { cpu: 'cpu', gpu: 'gpu', ram: 'ram', placa: 'placa', discos: 'ssd', fuente: 'psu', monitor: 'hz' };
const GUIA: Partial<Record<Zona, [string, string]>> = { cpu: ['identificar-componentes', 'Dónde verlo'], gpu: ['identificar-componentes', 'Dónde verlo'], ram: ['comprobar-ram', 'Dónde verlo'], placa: ['identificar-placa', 'Dónde verlo'], discos: ['ssd-o-hdd', 'Cómo saber de qué tipo es'], monitor: ['hercios', 'Cómo ver los hercios'], so: ['tpm', 'Cómo ver el TPM'], fuente: ['identificar-componentes', 'Dónde mirarlo'] };
const CPUS = ['Intel Core i5-9600K', 'Intel Core i7-9700K', 'Intel Core i5-10400F', 'Intel Core i5-12400F', 'Intel Core i5-13400F', 'Intel Core i7-14700K', 'AMD Ryzen 5 3600', 'AMD Ryzen 5 5600X', 'AMD Ryzen 7 5700X', 'AMD Ryzen 7 5800X3D', 'AMD Ryzen 5 7600', 'AMD Ryzen 7 7800X3D'];
const GPUS = ['NVIDIA GeForce GTX 1060', 'NVIDIA GeForce GTX 1650', 'NVIDIA GeForce GTX 1660 Super', 'NVIDIA GeForce RTX 2060', 'NVIDIA GeForce RTX 3060', 'NVIDIA GeForce RTX 4060', 'AMD Radeon RX 580', 'AMD Radeon RX 6600', 'AMD Radeon RX 7600', 'Intel UHD Graphics 630'];

function Ficha({ z, cerrar }: { z: Zona; cerrar: () => void }) {
  const p = pc.value, n = ZONAS.find((q) => q.id === z)!.nombre, t = DEF[z] ? termino(DEF[z]!) : undefined, g = GUIA[z];
  const cpu = z === 'cpu' ? identificarCpu(p.cpu.modelo) : null, pl = z === 'placa' ? buscarPlaca(p.placa.modelo) : null;
  return <div class="ficha">
    <div class="ficha-cab"><h2 tabIndex={-1}>{n}</h2><button type="button" class="redondo" aria-label="Cerrar la ficha" onClick={cerrar}><Icono n="cerrar" /></button></div>
    {t && <p class="def">{t.def} <a href={`#/glosario/${t.id}`}>Más sobre esto</a></p>}
    {z === 'cpu' && <><Texto etiqueta="Modelo" valor={p.cpu.modelo} poner={(v) => cambiarPc((q) => { q.cpu.modelo = v; })} lista={CPUS} ph="Intel Core i5-9600K" />
      {cpu?.texto && <div class="lectura"><b>{cpu.texto}</b><ul>{cpu.zocalo && <li>Zócalo {cpu.zocalo}. Es el que debe tener la placa.</li>}{cpu.ram.length > 0 && <li>Funciona con memoria {cpu.ram.join(' o ')}{cpu.ram.length > 1 ? ', según la placa' : ''}.</li>}<li>{cpu.w11 === 'si' ? 'Su generación está en las listas de Windows 11 de Microsoft.' : cpu.w11 === 'no' ? 'No está en la lista de Windows 11 de Microsoft.' : 'Mira en la lista de Microsoft si admite Windows 11.'}</li></ul></div>}
      <Elegir etiqueta="¿Qué tipo de equipo es?" valor={p.tipo} ops={[['', 'Sin indicar'], ['sobremesa', 'Sobremesa'], ['portatil', 'Portátil']]} poner={(v) => cambiarPc((q) => { q.tipo = v; })} /></>}
    {z === 'gpu' && <><Texto etiqueta="Modelo" valor={p.gpu.modelo} poner={(v) => cambiarPc((q) => { q.gpu.modelo = v; })} lista={GPUS} ph="NVIDIA GeForce GTX 1650" />
      {p.gpu.modelo && esIntegrada(p.gpu.modelo) ? <div class="lectura"><b>Gráfica integrada en el procesador</b><p>Usa parte de la memoria del equipo. Va bien para vídeo y trabajo; para juegos exigentes se queda corta.</p></div> : <Numero etiqueta="Memoria propia (VRAM)" unidad="GB" valor={p.gpu.vram} max={128} poner={(v) => cambiarPc((q) => { q.gpu.vram = v; })} ayuda="En el Administrador de tareas aparece como Memoria de GPU dedicada." />}</>}
    {z === 'ram' && <><div class="dos"><Numero etiqueta="Cantidad total" unidad="GB" valor={p.ram.gb} max={2048} poner={(v) => cambiarPc((q) => { q.ram.gb = v; })} /><Elegir<TipoRam> etiqueta="Tipo" valor={p.ram.tipo} ops={[['', 'No lo sé'], ['DDR3', 'DDR3'], ['DDR4', 'DDR4'], ['DDR5', 'DDR5']]} poner={(v) => cambiarPc((q) => { q.ram.tipo = v; })} /></div>
      <div class="dos"><Numero etiqueta="Módulos puestos" valor={p.ram.modulos} max={16} poner={(v) => cambiarPc((q) => { q.ram.modulos = v; })} /><Numero etiqueta="Ranuras en total" valor={p.ram.ranuras} max={16} poner={(v) => cambiarPc((q) => { q.ram.ranuras = v; })} /></div>
      <Numero etiqueta="Velocidad" unidad="MT/s" valor={p.ram.mhz} max={12000} poner={(v) => cambiarPc((q) => { q.ram.mhz = v; })} ayuda="Windows la llama MHz o MT/s según la versión." />
      {!p.ram.tipo && p.ram.mhz !== null && p.ram.mhz >= 2133 && <div class="lectura"><p>Por la velocidad, lo más habitual es que sea {p.ram.mhz >= 4800 ? 'DDR5' : 'DDR4'}. Confírmalo en la etiqueta del módulo o en el manual.</p></div>}</>}
    {z === 'placa' && <><Texto etiqueta="Fabricante y modelo" valor={p.placa.modelo} poner={(v) => cambiarPc((q) => { q.placa.modelo = v; })} ph="MSI MPG Z390 GAMING PLUS" ayuda="En Windows, msinfo32 lo llama Producto de placa base." />
      {pl && <div class="lectura"><b>Datos del fabricante</b><ul><li>{pl.ranurasM2} ranuras M.2, para SSD NVMe y SATA.</li><li>{pl.sata} puertos SATA. {pl.nota}</li><li>Memoria {pl.ram}, hasta {pl.ramMax} GB.</li></ul></div>}
      <Elegir<RanuraM2> etiqueta="¿Tiene ranura M.2?" valor={p.placa.m2} ops={[['', 'No lo sé'], ['ambos', 'Sí, para NVMe y SATA'], ['nvme', 'Sí, solo NVMe'], ['sata', 'Sí, solo SATA'], ['no', 'No tiene']]} poner={(v) => cambiarPc((q) => { q.placa.m2 = v; })} ayuda="Está en el manual, apartado M.2 o Almacenamiento." />
      <div class="dos"><Numero etiqueta="Ranuras M.2 libres" valor={p.placa.m2Libres} max={10} poner={(v) => cambiarPc((q) => { q.placa.m2Libres = v; })} /><Numero etiqueta="Conectores SATA libres" valor={p.placa.sataLibres} max={20} poner={(v) => cambiarPc((q) => { q.placa.sataLibres = v; })} /></div></>}
    {z === 'discos' && <Discos />}
    {z === 'fuente' && <><div class="dos"><Texto etiqueta="Fuente de alimentación" valor={p.fuente.modelo} poner={(v) => cambiarPc((q) => { q.fuente.modelo = v; })} /><Numero etiqueta="Potencia" unidad="W" valor={p.fuente.w} max={3000} poner={(v) => cambiarPc((q) => { q.fuente.w = v; })} /></div>
      <Texto etiqueta="Refrigeración del procesador" valor={p.refrigeracion.modelo} poner={(v) => cambiarPc((q) => { q.refrigeracion.modelo = v; })} /><div class="dos"><Texto etiqueta="Caja" valor={p.caja.modelo} poner={(v) => cambiarPc((q) => { q.caja.modelo = v; })} /><Numero etiqueta="Largo máximo de gráfica" unidad="mm" valor={p.caja.largoGpu} max={1000} poner={(v) => cambiarPc((q) => { q.caja.largoGpu = v; })} /></div>
      <p class="nota">Windows no puede ver estas piezas. Están en la factura o en su etiqueta, con el equipo apagado y desenchufado.</p></>}
    {z === 'monitor' && <><Texto etiqueta="Modelo" valor={p.monitor.modelo} poner={(v) => cambiarPc((q) => { q.monitor.modelo = v; })} /><div class="dos"><Numero etiqueta="Tamaño" unidad="pulgadas" valor={p.monitor.pulgadas} max={200} poner={(v) => cambiarPc((q) => { q.monitor.pulgadas = v; })} /><Texto etiqueta="Resolución" valor={p.monitor.resolucion} poner={(v) => cambiarPc((q) => { q.monitor.resolucion = v; })} lista={['1920 x 1080', '2560 x 1440', '3440 x 1440', '3840 x 2160']} /></div>
      <div class="dos"><Numero etiqueta="Hercios que admite" unidad="Hz" valor={p.monitor.hz} max={1500} poner={(v) => cambiarPc((q) => { q.monitor.hz = v; })} /><Numero etiqueta="Hercios que usa Windows" unidad="Hz" valor={p.monitor.hzActual} max={1500} poner={(v) => cambiarPc((q) => { q.monitor.hzActual = v; })} /></div>
      {p.monitor.hz !== null && p.monitor.hzActual !== null && p.monitor.hzActual < p.monitor.hz - 5 && <Aviso>Estás usando {p.monitor.hzActual} Hz de {p.monitor.hz}. <a href="#/guia/hercios">Cómo ponerlo bien</a></Aviso>}</>}
    {z === 'so' && <><Texto etiqueta="Versión" valor={p.so.nombre} poner={(v) => cambiarPc((q) => { q.so.nombre = v; })} lista={['Windows 11 Home', 'Windows 11 Pro', 'Windows 10 Home', 'Windows 10 Pro']} /><div class="dos"><Elegir etiqueta="Modo de BIOS" valor={p.so.modo} ops={[['', 'No lo sé'], ['UEFI', 'UEFI'], ['Heredado', 'Heredado']]} poner={(v) => cambiarPc((q) => { q.so.modo = v; })} /><Elegir etiqueta="TPM" valor={p.so.tpm} ops={[['', 'No lo sé'], ['2.0', '2.0'], ['1.2', '1.2'], ['no', 'No aparece']]} poner={(v) => cambiarPc((q) => { q.so.tpm = v; })} /></div>
      <Elegir<SiNo> etiqueta="Arranque seguro" valor={p.so.arranqueSeguro} ops={[['', 'No lo sé'], ['si', 'Activado'], ['no', 'Desactivado']]} poner={(v) => cambiarPc((q) => { q.so.arranqueSeguro = v; })} /><p><a href="#/mejorar/windows-11">Ver si puedes pasar a Windows 11</a></p></>}
    {z === 'perifericos' && <><Texto largo etiqueta="Periféricos" valor={p.perifericos} poner={(v) => cambiarPc((q) => { q.perifericos = v; })} ph="Teclado, ratón, volante, cascos, webcam…" /><Texto largo etiqueta="Notas" valor={p.notas} poner={(v) => cambiarPc((q) => { q.notas = v; })} ph="Fecha de compra, garantía, cosas que le has cambiado…" /><Texto etiqueta="Nombre de este PC" valor={p.nombre} poner={(v) => cambiarPc((q) => { q.nombre = v || 'Mi PC'; })} />
      <Usos /></>}
    {g && <Boton tipo="texto" icono="guias" href={`#/guia/${g[0]}`}>{g[1]}</Boton>}
  </div>;
}

export function Usos() {
  const p = pc.value;
  return <fieldset class="usos"><legend>¿Para qué lo usas?</legend>{USOS.map((u) => <label class="chip"><input type="checkbox" checked={p.usos.includes(u)} onChange={(e) => { const si = e.currentTarget.checked; cambiarPc((q) => { q.usos = si ? [...q.usos, u] : q.usos.filter((x) => x !== u); }); }} /><span>{u}</span></label>)}</fieldset>;
}

function Discos() {
  const p = pc.value;
  return <>{p.discos.map((d, i) => <fieldset class="disco"><legend>Disco {i + 1}</legend>
    <Texto etiqueta="Modelo" valor={d.modelo} poner={(v) => cambiarPc((q) => { const x = q.discos[i]!; x.modelo = v; if (!x.tipo) x.tipo = tipoDisco(v).tipo; })} ph="Kingston A400" />
    <div class="tres"><Elegir<TipoDisco> etiqueta="Tipo" valor={d.tipo} ops={[['', 'No lo sé'], ['HDD', 'Disco duro (HDD)'], ['SSD SATA', 'SSD SATA'], ['SSD NVMe', 'SSD NVMe']]} poner={(v) => cambiarPc((q) => { q.discos[i]!.tipo = v; })} /><Numero etiqueta="Tamaño" unidad="GB" valor={d.gb} max={200000} poner={(v) => cambiarPc((q) => { q.discos[i]!.gb = v; })} /><Numero etiqueta="Libre" unidad="GB" valor={d.libre} max={200000} poner={(v) => cambiarPc((q) => { q.discos[i]!.libre = v; })} /></div>
    <div class="fila"><label class="chip"><input type="radio" name="sistema" checked={d.sistema} onChange={() => cambiarPc((q) => { q.discos.forEach((x, k) => (x.sistema = k === i)); })} /><span>Aquí está Windows</span></label><Boton tipo="texto" etiqueta={`Quitar el disco ${i + 1}`} onClick={() => { const antes = datos.value; cambiarPc((q) => { q.discos.splice(i, 1); }); avisar('Disco quitado.', () => (datos.value = antes)); }}>Quitar</Boton></div>
  </fieldset>)}<Boton icono="mas" onClick={() => cambiarPc((q) => { q.discos.push({ id: nuevoId(), modelo: '', tipo: '', gb: null, libre: null, sistema: q.discos.length === 0 }); })}>Añadir un disco</Boton></>;
}

export function Importar({ cerrar }: { cerrar: () => void }) {
  const [l, setL] = useState<Lectura | null>(null), [error, setError] = useState(''), [si, setSi] = useState<Set<string>>(new Set()), [encima, setEncima] = useState(false); const caja = useRef<HTMLElement>(null);
  useEffect(() => { caja.current?.querySelector<HTMLElement>('h2')?.focus(); }, [l]);
  const abrir = async (f: File | undefined) => {
    if (!f) return; setError('');
    if (f.size > 20e6) return setError('Ese archivo es demasiado grande para ser de DxDiag o de Información del sistema.');
    try { const r = leer(decodificar(await f.arrayBuffer())); if (!r || !r.hallazgos.length) return setError('No reconozco ese archivo. Tiene que ser el .txt que guarda dxdiag o el que exporta msinfo32.'); setL(r); setSi(new Set(r.hallazgos.map((h) => h.clave))); } catch { setError('No he podido leer el archivo. Vuelve a guardarlo e inténtalo otra vez.'); }
  };
  if (l) return <section class="importar" ref={caja}><h2 tabIndex={-1}>Esto es lo que he encontrado</h2><p>Desmarca lo que no quieras guardar. No se ha copiado nada todavía.</p>
    <ul class="hallazgos">{l.hallazgos.map((h) => <li><label><input type="checkbox" checked={si.has(h.clave)} onChange={(e) => { const s = new Set(si); if (e.currentTarget.checked) s.add(h.clave); else s.delete(h.clave); setSi(s); }} /><span><b>{h.etiqueta}</b> {h.valor}{h.nota && <small>{h.nota}</small>}</span></label></li>)}</ul>
    <Aviso tipo="nota">He pasado por alto {l.ignorados.join(', ')}. No los necesitas aquí.</Aviso>
    <div class="fila"><Boton tipo="fuerte" disabled={!si.size} onClick={() => { const antes = datos.value; cambiarPc((q) => Object.assign(q, aplicarHallazgos(q, l.hallazgos.filter((h) => si.has(h.clave))))); cerrar(); avisar('Datos guardados en tu ficha.', () => (datos.value = antes)); }}>Guardar en mi ficha</Boton><Boton tipo="texto" onClick={cerrar}>Cancelar</Boton></div></section>;
  return <section class="importar" ref={caja}><h2 tabIndex={-1}>Leer un archivo de Windows</h2>
    <ol class="pasos-cortos"><li>Abre el menú Inicio, escribe <b class="tecla">dxdiag</b> y pulsa Intro.</li><li>Espera a que termine y pulsa <b class="tecla">Guardar toda la información</b>.</li><li>Elige aquí el archivo que has guardado.</li></ol>
    <label class={`soltar${encima ? ' encima' : ''}`} onDragOver={(e) => { e.preventDefault(); setEncima(true); }} onDragLeave={() => setEncima(false)} onDrop={(e) => { e.preventDefault(); setEncima(false); void abrir(e.dataTransfer?.files[0]); }}><Icono n="importar" t={28} /><b>Elegir el archivo</b><span>o suéltalo aquí. También vale el que exporta msinfo32.</span><input type="file" accept=".txt,text/plain" onChange={(e) => { void abrir(e.currentTarget.files?.[0]); e.currentTarget.value = ''; }} /></label>
    {error && <Aviso tipo="mal">{error}</Aviso>}
    <Aviso tipo="nota">El archivo se lee en tu navegador. No se envía a ningún sitio{COMPLETA ? '' : ' ni hace falta cuenta'}. Desconfía de cualquier web que te pida pegar un comando en Windows.</Aviso>
    <Boton tipo="texto" onClick={cerrar}>Cerrar</Boton></section>;
}
