import { useState } from 'preact/hooks';
import { avisar, comprobaciones, pc } from './estado.ts';
import { Aviso, Boton, fecha, Titulo } from './ui.tsx';
import { bloquesPc, mejoras, textoPc } from '../nucleo/informe.ts';
import { completo } from '../nucleo/consejos.ts';
import { hoy } from '../nucleo/tipos.ts';
import { logo, MARCA } from '../marca/marca.ts';
import { InformeExtra, SeccionesExtra, OPCIONES_EXTRA, encabezado } from '#edicion';

export type Partes = Record<string, boolean>;
export function Informe() {
  const p = pc.value, c = completo(p); const [v, setV] = useState<Partes>({ equipo: true, discos: true, windows: true, mejoras: true, comprobaciones: true, faltan: true, notas: false, ...Object.fromEntries(OPCIONES_EXTRA.map((o) => [o.id, true])) });
  const [venta, setVenta] = useState(false); const enc = encabezado.value;
  const ops: [string, string][] = [['equipo', 'Piezas'], ['discos', 'Almacenamiento'], ['windows', 'Windows'], ['mejoras', 'Qué mejorar'], ['comprobaciones', 'Problemas y comprobaciones'], ['faltan', 'Datos que faltan'], ['notas', 'Mis notas'], ...OPCIONES_EXTRA.map((o): [string, string] => [o.id, o.nombre])];
  const copiar = async () => { const t = textoPc(p); try { await navigator.clipboard.writeText(t); avisar('Copiado. Ya puedes pegarlo en un foro o en un mensaje.'); } catch { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); avisar('Copiado.'); } };
  if (!c.hechos) return <Titulo sub={<>Primero <a href="#/">rellena algún dato de tu PC</a>. Después podrás guardarlo en PDF o copiarlo para pedir ayuda.</>}>Todavía no hay nada que imprimir</Titulo>;
  return <><div class="no-imprimir"><Titulo sub="Revisa lo que sale antes de guardarlo o mandarlo a alguien.">Informe de tu PC</Titulo>
    <div class="informe-ops">{!venta && <fieldset class="usos"><legend>Qué incluir</legend>{ops.map(([id, n]) => <label class="chip"><input type="checkbox" checked={!!v[id]} onChange={(e) => setV({ ...v, [id]: e.currentTarget.checked })} /><span>{n}</span></label>)}</fieldset>}
      <InformeExtra venta={venta} setVenta={setVenta} />
      <div class="fila"><Boton tipo="fuerte" icono="informe" onClick={() => window.print()}>Guardar en PDF</Boton><Boton icono="copiar" onClick={() => void copiar()}>Copiar como texto</Boton></div><p class="nota">Se abre la ventana de imprimir. En Destino, elige «Guardar como PDF».</p></div></div>
    <article class="hoja">
      <header class="hoja-cab"><div><p class="hoja-t">{venta ? 'Ficha del equipo' : enc.titulo || 'Informe del equipo'}</p><p>{venta ? enc.titulo : p.nombre}{enc.autor && !venta ? `, preparado por ${enc.autor}` : ''}</p></div><p>{fecha(hoy())}</p></header>
      {bloquesPc(p, venta).filter((b) => venta ? b.id !== 'windows' || p.so.nombre : v[b.id]).map((b) => <section><h2>{b.titulo}</h2><table>{b.filas.map(([a, x]) => <tr><th scope="row">{a}</th><td>{x}</td></tr>)}</table></section>)}
      {!venta && v.mejoras && <section><h2>Qué miraría primero</h2><ol>{mejoras(p).map((x) => <li><b>{x.titulo}.</b> {x.porque}</li>)}</ol></section>}
      {!venta && v.comprobaciones && comprobaciones.value.length > 0 && <section><h2>Problemas y comprobaciones</h2>{comprobaciones.value.map((x) => <div class="comp"><p><b>{x.tema}</b>, {fecha(x.fecha)}. {x.resultado}</p>{x.hechos.length > 0 && <ul>{x.hechos.map((h) => <li>{h}</li>)}</ul>}</div>)}</section>}
      <SeccionesExtra v={v} venta={venta} />
      {!venta && v.faltan && c.faltan.length > 0 && <section><h2>Datos que faltan</h2><p>{c.faltan.join(', ')}.</p></section>}
      {!venta && v.notas && p.notas && <section><h2>Notas</h2><p class="pre">{p.notas}</p></section>}
      <footer><span dangerouslySetInnerHTML={{ __html: logo(18) }} />Hecho con {MARCA.nombre}. Los datos los ha escrito o revisado quien usa el equipo.</footer>
    </article>{p.discos.some((d) => !d.modelo) && <div class="no-imprimir"><Aviso>Hay discos sin modelo. Si es una ficha para vender, complétalos.</Aviso></div>}</>;
}
