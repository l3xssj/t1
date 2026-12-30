import { useState } from 'preact/hooks';
import { cambiarPc, pc, ruta } from './estado.ts';
import { Aviso, Boton, Elegir, euros, fecha, Fuentes, Icono, Numero, Texto, Titulo } from './ui.tsx';
import { consejos, completo } from '../nucleo/consejos.ts';
import type { Consejo } from '../nucleo/consejos.ts';
import { comprobar, NOMBRE_NIVEL, win11 } from '../nucleo/compat.ts';
import type { Nivel, Pieza, Veredicto } from '../nucleo/compat.ts';
import type { TipoRam } from '../nucleo/tipos.ts';
import { referencia } from '../nucleo/precios.ts';
import { guia } from '../contenido/guias.ts';
import { Usos } from './mipc.tsx';
import { ExtraVeredicto } from '#edicion';

export function TarjetaConsejo({ c, n }: { c: Consejo; n: number }) {
  const r = c.coste === 'pieza' ? referencia(c.id) : null, pres = pc.value.metas.presupuesto;
  return <article class={`consejo ${c.coste}`}><span class="num" aria-hidden="true">{n}</span><div><h3>{c.titulo}</h3><p>{c.porque}</p><p class="antes"><b>{c.coste === 'pieza' ? 'Antes de gastar:' : 'Cómo:'}</b> {c.antes}</p>
    {r && <p class="nota">El {fecha(r.fecha)}, {r.que} costaba entre {euros(r.desde)} y {euros(r.hasta)} en {r.donde}. Míralo hoy: cambia mucho.{pres !== null && pres < r.desde ? ` Con ${euros(pres)} no llegarías a esa referencia.` : ''}</p>}
    <p class="fila"><span class={`etq ${c.coste}`}>{c.coste === 'gratis' ? 'Gratis' : 'Hay que comprar'}</span>{c.guia && guia(c.guia) && <a href={`#/guia/${c.guia}`}>{guia(c.guia)!.titulo}</a>}</p></div></article>;
}

const TABS: [string, string][] = [['', 'Qué hacer primero'], ['compatible', '¿Será compatible?'], ['windows-11', 'Windows 11']];
export function Mejorar() {
  const t = ruta.value[1] ?? '';
  return <><Titulo sub="Primero lo que es gratis. Después, solo la pieza que te limita.">Mejorar mi PC</Titulo>
    <nav class="pestañas" aria-label="Apartados de Mejorar">{TABS.map(([id, n]) => <a href={`#/mejorar${id ? '/' + id : ''}`} aria-current={t === id ? 'page' : undefined}>{n}</a>)}</nav>
    {t === 'compatible' ? <Compatible /> : t === 'windows-11' ? <Windows11 /> : <Primero />}</>;
}

function Primero() {
  const p = pc.value, c = consejos(p), k = completo(p);
  return <div class="dos-col"><section><h2 class="oculto">Qué hacer primero</h2>
    {k.hechos === 0 ? <Aviso>Tu ficha está vacía, así que esto es general. <a href="#/">Rellena tu PC</a> y te lo ajusto.</Aviso> : k.hechos < 6 && <Aviso tipo="nota">Afinaría más con: {k.faltan.slice(0, 4).map((f) => f[0]!.toLowerCase() + f.slice(1)).join(', ')}. <a href="#/">Completar la ficha</a></Aviso>}
    <div class="consejos">{c.map((x, i) => <TarjetaConsejo c={x} n={i + 1} />)}</div></section>
    <aside class="lado"><h2>Cuéntame qué buscas</h2><Usos /><Texto etiqueta="Juegos o programas que te importan" valor={p.metas.juegos} poner={(v) => cambiarPc((q) => { q.metas.juegos = v; })} ph="iRacing, OBS…" ayuda="Mira sus requisitos en su página oficial y compáralos con tu ficha." /><Numero etiqueta="Lo que puedes gastar" unidad="€" valor={p.metas.presupuesto} max={100000} poner={(v) => cambiarPc((q) => { q.metas.presupuesto = v; })} /><Texto largo etiqueta="Qué te gustaría conseguir" valor={p.metas.objetivo} poner={(v) => cambiarPc((q) => { q.metas.objetivo = v; })} ph="Que encienda rápido, jugar a 1080p sin tirones…" /></aside></div>;
}

const CLASE: Record<Nivel, [string, string]> = { comprobada: ['ok', 'ok'], probable: ['prob', 'probable'], desconocida: ['duda', 'duda'], incompatible: ['mal', 'mal'] };
export function VeredictoVista({ v }: { v: Veredicto }) {
  const [c, i] = CLASE[v.nivel];
  return <div class={`veredicto ${c}`}><p class="sello"><Icono n={i} t={24} />{NOMBRE_NIVEL[v.nivel]}</p><h3>{v.titulo}</h3>
    {v.motivos.filter(Boolean).length > 0 && <ul>{v.motivos.filter(Boolean).map((m) => <li>{m}</li>)}</ul>}
    {v.faltan.length > 0 && <><h4>Lo que falta saber</h4><ul>{v.faltan.map((m) => <li>{m}</li>)}</ul></>}
    {v.pasos.length > 0 && <><h4>Antes de comprar</h4><ul>{v.pasos.map((m) => <li>{m}</li>)}</ul></>}
    {v.guias.length > 0 && <p class="fila">{v.guias.map((g) => guia(g) && <a href={`#/guia/${g}`}>{guia(g)!.titulo}</a>)}</p>}<Fuentes ids={v.fuentes} /></div>;
}

type T = 'ssd-nvme' | 'ssd-sata' | 'ssd-m2sata' | 'hdd' | 'ram' | 'gpu' | 'cpu';
function Compatible() {
  const [t, setT] = useState<T>('ssd-nvme'), [ram, setRam] = useState<TipoRam>(''), [gb, setGb] = useState<number | null>(null), [cpu, setCpu] = useState(''), [largo, setLargo] = useState<number | null>(null), [w, setW] = useState<number | null>(null), [con, setCon] = useState<'' | 'si' | 'no'>('');
  const pieza: Pieza = t === 'ram' ? { tipo: 'ram', ram, gb } : t === 'cpu' ? { tipo: 'cpu', modelo: cpu } : t === 'gpu' ? { tipo: 'gpu', largo, w, conector: con } : { tipo: t };
  const v = comprobar(pc.value, pieza);
  return <div class="dos-col"><section class="form"><h2>¿Qué quieres poner?</h2>
    <Elegir<T> etiqueta="Pieza" valor={t} poner={setT} ops={[['ssd-nvme', 'SSD M.2 NVMe'], ['ssd-m2sata', 'SSD M.2 SATA'], ['ssd-sata', 'SSD de 2,5 pulgadas (SATA)'], ['hdd', 'Disco duro'], ['ram', 'Memoria RAM'], ['gpu', 'Tarjeta gráfica'], ['cpu', 'Procesador']]} />
    {t === 'ram' && <div class="dos"><Elegir<TipoRam> etiqueta="Tipo que vas a comprar" valor={ram} poner={setRam} ops={[['', 'Elige'], ['DDR3', 'DDR3'], ['DDR4', 'DDR4'], ['DDR5', 'DDR5']]} /><Numero etiqueta="Cantidad que añades" unidad="GB" valor={gb} poner={setGb} max={1024} /></div>}
    {t === 'cpu' && <Texto etiqueta="Procesador que quieres" valor={cpu} poner={setCpu} ph="Intel Core i7-9700K" />}
    {t === 'gpu' && <><p class="nota">Los tres datos están en la página de la gráfica, dentro de Especificaciones.</p><Numero etiqueta="Largo de la gráfica" unidad="mm" valor={largo} poner={setLargo} max={600} /><Numero etiqueta="Fuente que recomienda su fabricante" unidad="W" valor={w} poner={setW} max={3000} /><Elegir etiqueta="¿Tu fuente tiene el conector que pide?" valor={con} poner={setCon} ops={[['', 'No lo sé'], ['si', 'Sí'], ['no', 'No']]} /></>}
    <p class="nota">Uso los datos de <a href="#/">tu ficha</a>. Si falta algo importante, te lo digo en vez de darlo por bueno.</p></section>
    <section aria-live="polite"><h2 class="oculto">Resultado</h2><VeredictoVista v={v} /><ExtraVeredicto v={v} pieza={t} /></section></div>;
}

function Windows11() {
  const w = win11(pc.value); const c = { si: 'ok', revisar: 'duda', no: 'mal', desconocido: 'duda' }[w.nivel];
  return <section class="w11"><div class={`veredicto ${c}`}><p class="sello"><Icono n={{ si: 'probable', revisar: 'duda', no: 'mal', desconocido: 'duda' }[w.nivel]} t={24} />Requisitos de Windows 11</p><h3>{w.titulo}</h3><ul class="puntos">{w.puntos.map((q) => <li class={q.estado}><Icono n={{ ok: 'ok', mal: 'mal', falta: 'duda' }[q.estado]} /><span><b>{q.nombre}.</b> {q.texto} {q.guia && q.estado !== 'ok' && <a href={`#/guia/${q.guia}`}>Cómo mirarlo</a>}</span></li>)}</ul></div>
    <Aviso tipo="nota">La última palabra la tiene la aplicación <b>Comprobación de estado del PC</b>, de Microsoft. Pásala antes de actualizar. Esto te sirve para saber qué falta y por qué.</Aviso>
    {(w.nivel === 'no' || /10/.test(pc.value.so.nombre)) && <p>Si te quedas en Windows 10, hay parches de seguridad hasta el 12 de octubre de 2027. <a href="#/guia/windows-10-parches">Cómo apuntarte</a></p>}
    <div class="fila"><Boton href="#/guia/preparar-actualizacion" icono="guias">Preparar el PC antes de actualizar</Boton></div><Fuentes ids={['ms-w11', 'ms-estado', 'ms-cpu-intel', 'ms-cpu-amd', 'ms-esu']} /></section>;
}
