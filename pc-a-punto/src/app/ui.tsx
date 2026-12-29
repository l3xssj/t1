import type { ComponentChildren } from 'preact';
import { useId, useState } from 'preact/hooks';
import { icono } from '../marca/marca.ts';
import { FUENTES } from '../contenido/fuentes.ts';
import type { IdFuente } from '../contenido/fuentes.ts';

export const Icono = ({ n, t }: { n: string; t?: number }) => <span class="ico" dangerouslySetInnerHTML={{ __html: icono(n, t) }} />;
/** Texto con **marcas** para lo que se lee en pantalla. No interpreta HTML. */
export const Rico = ({ t }: { t: string }) => <>{t.split(/\*\*(.+?)\*\*/).map((x, i) => (i % 2 ? <b class="tecla">{x}</b> : x))}</>;

export function Boton(p: { children: ComponentChildren; onClick?: () => void; href?: string; tipo?: 'fuerte' | 'suave' | 'texto'; icono?: string; disabled?: boolean; etiqueta?: string }) {
  const c = `btn ${p.tipo ?? 'suave'}`; const d = <>{p.icono && <Icono n={p.icono} t={20} />}{p.children}</>;
  return p.href ? <a class={c} href={p.href}>{d}</a> : <button type="button" class={c} onClick={p.onClick} disabled={p.disabled} aria-label={p.etiqueta}>{d}</button>;
}
export function Texto(p: { etiqueta: string; valor: string; poner: (v: string) => void; ayuda?: string; lista?: string[]; ph?: string; largo?: boolean; tipo?: 'text' | 'url' }) {
  const id = useId();
  return <div class="campo"><label for={id}>{p.etiqueta}</label>
    {p.largo ? <textarea id={id} rows={3} value={p.valor} maxLength={4000} onInput={(e) => p.poner(e.currentTarget.value)} placeholder={p.ph} />
      : <input id={id} type={p.tipo ?? 'text'} value={p.valor} maxLength={300} onInput={(e) => p.poner(e.currentTarget.value)} placeholder={p.ph} list={p.lista ? id + 'l' : undefined} autocomplete="off" />}
    {p.lista && <datalist id={id + 'l'}>{p.lista.map((x) => <option value={x} />)}</datalist>}
    {p.ayuda && <small>{p.ayuda}</small>}</div>;
}
export function Numero(p: { etiqueta: string; valor: number | null; poner: (v: number | null) => void; unidad?: string; ayuda?: string; max?: number }) {
  const id = useId(); const [t, setT] = useState<string | null>(null);
  const v = t ?? (p.valor === null ? '' : String(p.valor).replace('.', ',')); const n = v.trim() === '' ? null : Number(v.replace(/\./g, '').replace(',', '.')); const mal = n !== null && (!Number.isFinite(n) || n < 0 || n > (p.max ?? 1e6));
  return <div class="campo"><label for={id}>{p.etiqueta}</label><div class="con-unidad"><input id={id} inputMode="decimal" value={v} aria-invalid={mal} aria-describedby={mal ? id + 'e' : undefined} autocomplete="off" onInput={(e) => { const x = e.currentTarget.value; setT(x); const q = x.trim() === '' ? null : Number(x.replace(/\./g, '').replace(',', '.')); if (q === null || (Number.isFinite(q) && q >= 0 && q <= (p.max ?? 1e6))) p.poner(q); }} onBlur={() => !mal && setT(null)} />{p.unidad && <span>{p.unidad}</span>}</div>
    {mal ? <small class="mal" id={id + 'e'}>Escribe un número entre 0 y {p.max ?? '1.000.000'}.</small> : p.ayuda && <small>{p.ayuda}</small>}</div>;
}
export function Elegir<T extends string>(p: { etiqueta: string; valor: T; ops: [T, string][]; poner: (v: T) => void; ayuda?: string }) {
  const id = useId();
  return <div class="campo"><label for={id}>{p.etiqueta}</label><select id={id} value={p.valor} onChange={(e) => p.poner(e.currentTarget.value as T)}>{p.ops.map(([v, t]) => <option value={v}>{t}</option>)}</select>{p.ayuda && <small>{p.ayuda}</small>}</div>;
}
export const Aviso = ({ children, tipo = 'aviso' }: { children: ComponentChildren; tipo?: 'aviso' | 'mal' | 'nota' }) => <div class={`aviso ${tipo}`} role={tipo === 'mal' ? 'alert' : undefined}><Icono n={tipo === 'nota' ? 'escudo' : 'aviso'} /><div>{children}</div></div>;
export function Fuentes({ ids }: { ids: readonly string[] }) {
  const u = [...new Set(ids)].map((i) => FUENTES[i as IdFuente]).filter(Boolean); if (!u.length) return null;
  return <details class="fuentes"><summary>De dónde sale esto</summary><ul>{u.map((f) => <li><a href={f.url} target="_blank" rel="noopener noreferrer">{f.titulo}</a>, {f.quien}. Consultado el {f.consultado.split('-').reverse().join('/')}.</li>)}</ul></details>;
}
export const Titulo = ({ children, sub, atras }: { children: ComponentChildren; sub?: ComponentChildren; atras?: [string, string] }) => <header class="titulo">{atras && <a class="atras" href={atras[0]}><Icono n="atras" t={18} />{atras[1]}</a>}<h1 tabIndex={-1}>{children}</h1>{sub && <p>{sub}</p>}</header>;
export const euros = (n: number) => n.toLocaleString('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: Number.isInteger(n) ? 0 : 2 });
export const fecha = (s: string) => s.split('-').reverse().join('/');
