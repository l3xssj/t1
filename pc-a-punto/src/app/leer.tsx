import { useState } from 'preact/hooks';
import { ruta } from './estado.ts';
import { Aviso, Fuentes, fecha, Icono, Rico, Titulo } from './ui.tsx';
import { GLOSARIO, TEMAS, termino } from '../contenido/glosario.ts';
import type { Termino } from '../contenido/glosario.ts';
import { GUIAS } from '../contenido/guias.ts';
import type { Guia } from '../contenido/guias.ts';
import { GUIAS_EXTRA, GuiasCerradas } from '#edicion';

const llano = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
export const todas = (): Guia[] => [...GUIAS, ...GUIAS_EXTRA];

function Buscador({ q, poner, ph }: { q: string; poner: (v: string) => void; ph: string }) { return <div class="buscador"><Icono n="buscar" /><input type="search" value={q} placeholder={ph} aria-label={ph} onInput={(e) => poner(e.currentTarget.value)} /></div>; }
const Entrada = ({ t }: { t: Termino }) => <article class="termino" id={t.id}><h3>{t.termino}{t.largo && <small>{t.largo}</small>}</h3><p>{t.def}</p><p><b>Ejemplo.</b> {t.ejemplo}</p><p><b>Para qué te sirve.</b> {t.sirve}</p><p class="rel">{t.rel.map((r) => { const x = termino(r); return x && <a href={`#/glosario/${r}`}>{x.termino}</a>; })}</p>{t.fuente && <Fuentes ids={[t.fuente]} />}</article>;

export function Aprende() {
  const t = TEMAS.find((x) => x.id === ruta.value[1]);
  if (t) return <><Titulo atras={['#/aprende', 'Todos los temas']} sub={t.intro}>{t.nombre}</Titulo><div class="terminos">{GLOSARIO.filter((g) => g.tema === t.id).map((g) => <Entrada t={g} />)}</div>
    {GUIAS.some((g) => g.tema === t.id) && <section class="bloque"><h2>Para hacerlo tú</h2><ListaGuias gs={GUIAS.filter((g) => g.tema === t.id)} /></section>}</>;
  return <><Titulo sub="Ocho temas cortos. Cada palabra con su ejemplo y para qué te sirve saberla.">Aprende informática</Titulo>
    <ul class="temas">{TEMAS.map((x) => <li class={`tema-${x.id}`}><a href={`#/aprende/${x.id}`}><b>{x.nombre}</b><span>{x.intro}</span><small>{GLOSARIO.filter((g) => g.tema === x.id).map((g) => g.termino).slice(0, 4).join(', ')}…</small></a></li>)}</ul><p><a href="#/glosario">Buscar una palabra en el glosario</a></p></>;
}
export function Glosario() {
  const id = ruta.value[1], uno = id ? termino(id) : undefined, [q, setQ] = useState('');
  if (uno) return <><Titulo atras={['#/glosario', 'Glosario']}>{uno.termino}</Titulo><div class="terminos uno"><Entrada t={uno} /></div></>;
  const b = llano(q.trim()), l = GLOSARIO.filter((g) => !b || llano([g.termino, g.largo, g.def].join(' ')).includes(b)).sort((a, z) => a.termino.localeCompare(z.termino, 'es'));
  return <><Titulo sub="Las siglas que salen en cualquier ficha de producto, en una frase.">Glosario</Titulo><Buscador q={q} poner={setQ} ph="Buscar una palabra: NVMe, TPM, stuttering…" />
    <p class="oculto" role="status">{l.length} resultados</p>{l.length ? <dl class="glosario">{l.map((g) => <div><dt><a href={`#/glosario/${g.id}`}>{g.termino}</a></dt><dd>{g.def}</dd></div>)}</dl> : <p>No tengo «{q}» todavía. Prueba con la sigla o con otra palabra.</p>}</>;
}
export const ListaGuias = ({ gs }: { gs: Guia[] }) => <ul class="guias">{gs.map((g) => <li><a href={`#/guia/${g.id}`}><b>{g.titulo}</b><span>{g.resumen}</span><small><span class={`dif d-${g.dificultad[0]}`}>{g.dificultad}</span>{g.minutos} min</small></a></li>)}</ul>;
export function Guias() {
  const [q, setQ] = useState(''), b = llano(q.trim()), l = GUIAS.filter((g) => !b || llano([g.titulo, g.resumen, g.busqueda].join(' ')).includes(b));
  return <><Titulo sub="Paso a paso, con lo que trae Windows. Ninguna te pide instalar un programa ni pegar un comando raro.">Guías</Titulo><Buscador q={q} poner={setQ} ph="Buscar una guía" />{l.length ? <ListaGuias gs={l} /> : <p>No hay ninguna guía sobre «{q}». Quizá te ayude el <a href="#/diagnostico">diagnóstico</a>.</p>}{!b && <GuiasCerradas />}</>;
}
export function GuiaVista() {
  const g = todas().find((x) => x.id === ruta.value[1]), [w10, setW10] = useState(false);
  if (!g) return <Titulo atras={['#/guias', 'Guías']} sub="Puede que el enlace sea antiguo o que esa guía sea de la versión completa.">No encuentro esa guía</Titulo>;
  const dos = g.pasos.some((p) => p.w10);
  return <article class="guia"><Titulo atras={['#/guias', 'Guías']} sub={g.resumen}>{g.titulo}</Titulo><p class="datos"><span class={`dif d-${g.dificultad[0]}`}>{g.dificultad}</span><span>{g.minutos} minutos</span><span>Revisada el {fecha(g.revisada)}</span></p>
    {g.aviso && <Aviso tipo={g.dificultad === 'Fácil' ? 'aviso' : 'mal'}>{g.aviso}</Aviso>}
    {dos && <div class="segmento" role="group" aria-label="Versión de Windows"><button type="button" aria-pressed={!w10} onClick={() => setW10(false)}>Windows 11</button><button type="button" aria-pressed={w10} onClick={() => setW10(true)}>Windows 10</button></div>}
    <ol class="pasos">{g.pasos.map((p) => <li><p><Rico t={p.t} /></p>{w10 && p.w10 && <p class="w10"><Rico t={p.w10} /></p>}</li>)}</ol>
    <div class="fin"><h2>Qué deberías ver</h2><p>{g.resultado}</p><h2>Si no sale así</h2><p><Rico t={g.siNo} /></p></div>
    <p class="rel">{g.terminos.map((t) => { const x = termino(t); return x && <a href={`#/glosario/${t}`}>{x.termino}</a>; })}</p><Fuentes ids={g.fuentes} /></article>;
}
