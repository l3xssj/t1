/** Funciones de la versión completa. Este módulo no se incluye al construir la gratuita. */
import { signal } from '@preact/signals';
import { useState } from 'preact/hooks';
import { añadirPc, avisar, cambiarPlan, datos, pc, plan, quitarPc } from '../estado.ts';
import { Boton, Elegir, euros, fecha, Icono, Numero, Texto, Titulo } from '../ui.tsx';
import { GUIAS_COMPLETA } from '../../contenido/guias-completa.ts';
import type { Veredicto } from '../../nucleo/compat.ts';
import { NOMBRE_NIVEL } from '../../nucleo/compat.ts';
import { totalPlan } from '../../nucleo/informe.ts';
import { hoy, nuevoId, pcVacio } from '../../nucleo/tipos.ts';
import type { Plan } from '../../nucleo/tipos.ts';
import { ListaGuias } from '../leer.tsx';

export const GUIAS_EXTRA = GUIAS_COMPLETA;
export const OPCIONES_EXTRA = [{ id: 'plan', nombre: 'Plan de mejora' }, { id: 'historial', nombre: 'Historial' }];
const leerEnc = () => { try { return { titulo: '', autor: '', ...JSON.parse(localStorage.getItem('encabezado') ?? '{}') }; } catch { return { titulo: '', autor: '' }; } };
export const encabezado = signal<{ titulo: string; autor: string }>(leerEnc());
const ponerEnc = (x: Partial<{ titulo: string; autor: string }>) => { encabezado.value = { ...encabezado.value, ...x }; try { localStorage.setItem('encabezado', JSON.stringify(encabezado.value)); } catch { /* sin permiso */ } };

export function InformeExtra({ venta, setVenta }: { venta: boolean; setVenta: (v: boolean) => void }) {
  const e = encabezado.value;
  return <><div class="segmento" role="group" aria-label="Tipo de informe"><button type="button" aria-pressed={!venta} onClick={() => setVenta(false)}>Informe completo</button><button type="button" aria-pressed={venta} onClick={() => setVenta(true)}>Ficha para vender</button></div>
    <div class="dos"><Texto etiqueta={venta ? 'Título del anuncio' : 'Título del informe'} valor={e.titulo} poner={(v) => ponerEnc({ titulo: v })} />{!venta && <Texto etiqueta="Preparado por" valor={e.autor} poner={(v) => ponerEnc({ autor: v })} />}</div>
    {venta && <p class="nota">La ficha para vender no lleva notas, espacio libre, problemas ni el nombre que le has puesto al PC.</p>}</>;
}
export function SeccionesExtra({ v, venta }: { v: Record<string, boolean>; venta: boolean }) {
  const p = plan.value, t = totalPlan(p); if (venta) return null;
  return <>{v.plan && p.deseos.length > 0 && <section><h2>Plan de mejora</h2>{p.objetivo && <p>{p.objetivo}</p>}<table>{[...p.deseos].sort((a, b) => a.prioridad - b.prioridad).map((d) => <tr><th scope="row">{d.pieza || 'Sin nombre'}</th><td>{d.comprado ? 'Comprado' : ['', 'Primero', 'Después', 'Algún día'][d.prioridad]}{d.precio !== null ? `, ${euros(d.precio)}` : ', sin precio'}{d.motivo ? `. ${d.motivo}` : ''}</td></tr>)}<tr><th scope="row">Pendiente de comprar</th><td><b>{euros(t.total)}</b></td></tr></table></section>}
    {v.historial && p.historial.length > 0 && <section><h2>Historial</h2><ul>{p.historial.map((h) => <li>{fecha(h.fecha)}. {h.texto}</li>)}</ul></section>}</>;
}
const NOMBRE: Record<string, string> = { 'ssd-nvme': 'SSD M.2 NVMe', 'ssd-m2sata': 'SSD M.2 SATA', 'ssd-sata': 'SSD de 2,5 pulgadas', hdd: 'Disco duro', ram: 'Memoria RAM', gpu: 'Tarjeta gráfica', cpu: 'Procesador' };
export const ExtraVeredicto = ({ v, pieza }: { v: Veredicto; pieza: string }) => v.nivel === 'incompatible' ? null : <Boton icono="plan" onClick={() => { cambiarPlan((p) => { p.deseos.push({ id: nuevoId(), pieza: NOMBRE[pieza] ?? pieza, precio: null, enlace: '', prioridad: 2, motivo: `${NOMBRE_NIVEL[v.nivel]}: ${v.titulo.toLowerCase()}`, comprado: false }); }); avisar('Añadido a tu plan.'); }}>Añadir a mi plan</Boton>;
export const GuiasCerradas = () => <section class="bloque"><h2>Solo en tu versión completa</h2><ListaGuias gs={GUIAS_COMPLETA} /></section>;

const anotar = (p: Plan, texto: string) => p.historial.unshift({ fecha: hoy(), texto });
export function PlanPagina() {
  const p = plan.value, t = totalPlan(p), [tarea, setTarea] = useState(''), [suceso, setSuceso] = useState(''); const queda = p.presupuesto === null ? null : p.presupuesto - t.total;
  const quitar = (f: (x: Plan) => void, txt: string) => { const antes = datos.value; cambiarPlan(f); avisar(txt, () => (datos.value = antes)); };
  return <><Titulo sub="Apunta lo que quieres cambiar y por qué. Si dentro de una semana sigue teniendo sentido, cómpralo.">Plan de mejora</Titulo>
    <div class="dos-col"><section><h2>Piezas</h2>
      {p.deseos.length === 0 && <p class="vacio">Todavía no hay nada. Puedes pasar una pieza por <a href="#/mejorar/compatible">¿Será compatible?</a> y añadirla desde allí.</p>}
      {[...p.deseos].sort((a, b) => Number(a.comprado) - Number(b.comprado) || a.prioridad - b.prioridad).map((d) => { const con = (f: (x: Plan['deseos'][number]) => void) => cambiarPlan((q) => f(q.deseos.find((x) => x.id === d.id)!)); return <fieldset class={`disco${d.comprado ? ' comprado' : ''}`} key={d.id}><legend>{d.pieza || 'Pieza nueva'}</legend>
        <div class="tres"><Texto etiqueta="Pieza" valor={d.pieza} poner={(v) => con((x) => { x.pieza = v; })} /><Numero etiqueta="Precio que has visto" unidad="€" valor={d.precio} max={100000} poner={(v) => con((x) => { x.precio = v; })} /><Elegir etiqueta="Cuándo" valor={String(d.prioridad)} ops={[['1', 'Primero'], ['2', 'Después'], ['3', 'Algún día']]} poner={(v) => con((x) => { x.prioridad = Number(v) as 1 | 2 | 3; })} /></div>
        <Texto etiqueta="Por qué la quieres" valor={d.motivo} poner={(v) => con((x) => { x.motivo = v; })} /><Texto etiqueta="Enlace" tipo="url" valor={d.enlace} poner={(v) => con((x) => { x.enlace = v; })} ph="https://" />
        <div class="fila"><label class="chip"><input type="checkbox" checked={d.comprado} onChange={(e) => { const si = e.currentTarget.checked; cambiarPlan((q) => { const x = q.deseos.find((y) => y.id === d.id)!; x.comprado = si; if (si) anotar(q, `Comprado: ${x.pieza || 'pieza'}${x.precio !== null ? `, ${euros(x.precio)}` : ''}`); }); }} /><span>Ya la tengo</span></label>{/^https?:\/\//i.test(d.enlace) && <a href={d.enlace} target="_blank" rel="noopener noreferrer">Abrir el enlace</a>}<Boton tipo="texto" onClick={() => quitar((q) => { q.deseos = q.deseos.filter((x) => x.id !== d.id); }, 'Pieza quitada.')}>Quitar</Boton></div></fieldset>; })}
      <Boton icono="mas" onClick={() => cambiarPlan((q) => { q.deseos.push({ id: nuevoId(), pieza: '', precio: null, enlace: '', prioridad: 2, motivo: '', comprado: false }); })}>Añadir una pieza</Boton></section>
      <aside class="lado"><h2>Cuentas</h2><Numero etiqueta="Presupuesto" unidad="€" valor={p.presupuesto} max={100000} poner={(v) => cambiarPlan((q) => { q.presupuesto = v; })} />
        <dl class="cuentas"><div><dt>Pendiente de comprar</dt><dd>{euros(t.total)}</dd></div><div><dt>Ya gastado</dt><dd>{euros(t.gastado)}</dd></div>{queda !== null && <div class={queda < 0 ? 'mal' : ''}><dt>{queda < 0 ? 'Te pasas en' : 'Te sobra'}</dt><dd>{euros(Math.abs(queda))}</dd></div>}</dl>
        {t.sinPrecio > 0 && <p class="nota">{t.sinPrecio === 1 ? 'Hay una pieza sin precio.' : `Hay ${t.sinPrecio} piezas sin precio.`} El total saldrá mayor.</p>}
        <Texto largo etiqueta="Objetivo" valor={p.objetivo} poner={(v) => cambiarPlan((q) => { q.objetivo = v; })} />
        <h2>Tareas</h2><ul class="checks">{p.tareas.map((x) => <li><label class={x.hecha ? 'hecho' : ''}><input type="checkbox" checked={x.hecha} onChange={() => cambiarPlan((q) => { const y = q.tareas.find((k) => k.id === x.id)!; y.hecha = !y.hecha; if (y.hecha) anotar(q, `Hecho: ${y.texto}`); })} /><span>{x.texto}</span></label><button type="button" class="redondo" aria-label={`Quitar: ${x.texto}`} onClick={() => quitar((q) => { q.tareas = q.tareas.filter((k) => k.id !== x.id); }, 'Tarea quitada.')}><Icono n="cerrar" t={18} /></button></li>)}</ul>
        <form class="añadir" onSubmit={(e) => { e.preventDefault(); if (tarea.trim()) { cambiarPlan((q) => { q.tareas.push({ id: nuevoId(), texto: tarea.trim(), hecha: false }); }); setTarea(''); } }}><Texto etiqueta="Tarea nueva" valor={tarea} poner={setTarea} /><button class="btn suave">Añadir</button></form>
        <h2>Historial</h2>{p.historial.length === 0 ? <p class="vacio">Aquí queda lo que vayas comprando y haciendo.</p> : <ul class="historial">{p.historial.slice(0, 30).map((h) => <li><time>{fecha(h.fecha)}</time> {h.texto}</li>)}</ul>}
        <form class="añadir" onSubmit={(e) => { e.preventDefault(); if (suceso.trim()) { cambiarPlan((q) => anotar(q, suceso.trim())); setSuceso(''); } }}><Texto etiqueta="Apuntar algo que has hecho" valor={suceso} poner={setSuceso} /><button class="btn suave">Apuntar</button></form></aside></div></>;
}
export function VariosPc() {
  const d = datos.value; return <section class="bloque"><h2>Tus PC</h2><ul class="varios">{d.pcs.map((x) => <li><label class="chip"><input type="radio" name="activo" checked={x.id === pc.value.id} onChange={() => (datos.value = { ...datos.value, activo: x.id })} /><span>{x.nombre}</span></label>{d.pcs.length > 1 && <Boton tipo="texto" etiqueta={`Quitar ${x.nombre}`} onClick={() => quitarPc(x.id)}>Quitar</Boton>}</li>)}</ul><Boton icono="mas" onClick={() => { añadirPc(pcVacio(`PC ${d.pcs.length + 1}`)); avisar('PC nuevo creado. Ya lo estás viendo.'); }}>Añadir otro PC</Boton></section>;
}
