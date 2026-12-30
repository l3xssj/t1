import { useState } from 'preact/hooks';
import { avisar, guardarComprobacion, pc, ruta } from './estado.ts';
import { Aviso, Boton, Fuentes, Icono, Titulo } from './ui.tsx';
import { DIAGNOSTICOS, diagnostico, evaluar } from '../contenido/diagnosticos.ts';
import type { Diagnostico as D, Resultado } from '../contenido/diagnosticos.ts';
import { guia } from '../contenido/guias.ts';
import { hoy } from '../nucleo/tipos.ts';

export function Diagnostico() {
  const d = diagnostico(ruta.value[1] ?? '');
  if (d) return <Caso key={d.id} d={d} />;
  return <><Titulo sub="Respondes a unas preguntas y te digo por dónde empezar a mirar, de lo más fácil a lo más raro.">¿Qué le pasa a tu PC?</Titulo>
    <ul class="casos">{DIAGNOSTICOS.map((x) => <li><a href={`#/diagnostico/${x.id}`}><b>{x.titulo}</b><span>{x.resumen}</span></a></li>)}</ul>
    <Aviso><b>Si huele a quemado, echa humo o hay líquido dentro,</b> desenchufa el equipo ahora y no lo enciendas. Eso no se diagnostica desde aquí.</Aviso></>;
}

function Caso({ d }: { d: D }) {
  const [r, setR] = useState<Record<string, string>>({}), [i, setI] = useState(0); const fin = i >= d.preguntas.length, q = d.preguntas[i];
  const urg = d.urgente && r[d.urgente.si[0]] === d.urgente.si[1] ? d.urgente.texto : '';
  const enfocar = () => requestAnimationFrame(() => document.querySelector<HTMLElement>('.pregunta h2, .resultado h2')?.focus());
  const responder = (v: string) => { setR({ ...r, [q!.id]: v }); setI(i + 1); enfocar(); };
  return <><Titulo atras={['#/diagnostico', 'Todos los problemas']}>{d.titulo}</Titulo>
    {urg && <Aviso tipo="mal"><b>Antes de nada.</b> {urg}</Aviso>}
    {!fin && q ? <section class="pregunta"><p class="avance" aria-hidden="true">{d.preguntas.map((_, k) => <i class={k <= i ? 'si' : ''} />)}</p><p class="oculto">Pregunta {i + 1} de {d.preguntas.length}</p><h2 tabIndex={-1}>{q.t}</h2>{q.ayuda && <p class="nota">{q.ayuda}</p>}
      <div class="opciones">{q.ops.map((o) => <button type="button" class={r[q.id] === o.v ? 'elegida' : ''} onClick={() => responder(o.v)}>{o.t}</button>)}</div>
      {i > 0 && <Boton tipo="texto" icono="atras" onClick={() => { setI(i - 1); enfocar(); }}>Pregunta anterior</Boton>}</section>
      : <Resultados d={d} r={r} volver={() => { setI(0); setR({}); enfocar(); }} />}</>;
}

function Resultados({ d, r, volver }: { d: D; r: Record<string, string>; volver: () => void }) {
  const p = pc.value, e = evaluar(d, r, p).slice(0, 4), pistas = d.pista?.(p) ?? []; const [hechos, setHechos] = useState<Set<string>>(new Set()), [ok, setOk] = useState(false);
  const alternar = (k: string) => { const s = new Set(hechos); if (s.has(k)) s.delete(k); else s.add(k); setHechos(s); };
  const guardar = (resultado: string) => { guardarComprobacion({ fecha: hoy(), tema: d.titulo, resultado, hechos: [...hechos].map((k) => k.split('|')[1]!) }); setOk(true); avisar('Guardado en tu informe.'); };
  return <section class="resultado"><h2 tabIndex={-1}>Empieza por aquí</h2><p>Son causas posibles, ordenadas por lo que has contado. Hasta que no hagas la comprobación, ninguna es segura.</p>
    {pistas.length > 0 && <Aviso tipo="nota">He tenido en cuenta tu ficha. {pistas.map((x) => x.texto).join(' ')}</Aviso>}
    {e.map((x, i) => <CausaVista x={x} abierta={i === 0} hechos={hechos} alternar={alternar} />)}
    <div class="cierre"><h3>¿Se ha arreglado?</h3><div class="fila"><Boton tipo="fuerte" disabled={ok} onClick={() => guardar(`Arreglado. Causa: ${e[0]!.causa.titulo}`)}>Sí, guardar en mi informe</Boton><Boton disabled={ok} onClick={() => guardar(`Sin resolver. Causa más probable: ${e[0]!.causa.titulo}`)}>Todavía no, guardar lo que he probado</Boton><Boton tipo="texto" onClick={volver}>Volver a empezar</Boton></div>{ok && <p><a href="#/informe">Ver el informe</a>. Si vas a pedir ayuda, llévalo: ahorra media conversación.</p>}</div></section>;
}

function CausaVista({ x, abierta, hechos, alternar }: { x: Resultado; abierta: boolean; hechos: Set<string>; alternar: (k: string) => void }) {
  const c = x.causa; const paso = (t: string) => { const k = c.id + '|' + t; return <li><label class={hechos.has(k) ? 'hecho' : ''}><input type="checkbox" checked={hechos.has(k)} onChange={() => alternar(k)} /><span>{t}</span></label></li>; };
  return <details class="causa" open={abierta}><summary><span class={`etq ${x.grado === 'La más probable' ? 'oro' : ''}`}>{x.grado}</span><h3>{c.titulo}</h3><Icono n="abajo" /></summary><div class="causa-d"><p>{c.explica}</p>
    <h4>Compruébalo</h4><ul class="checks">{c.comprobar.map(paso)}</ul><h4>Si es esto</h4><ol class="checks">{c.pasos.map(paso)}</ol>
    <p class="espera"><Icono n="ok" />{c.resultado}</p>{c.aviso && <Aviso tipo={c.riesgo === 'alto' ? 'mal' : 'aviso'}>{c.aviso}</Aviso>}<p><b>Cuándo pedir ayuda.</b> {c.ayuda}</p>
    {c.guia && guia(c.guia) && <p><a href={`#/guia/${c.guia}`}>Guía: {guia(c.guia)!.titulo}</a></p>}{c.fuentes && <Fuentes ids={c.fuentes} />}</div></details>;
}
