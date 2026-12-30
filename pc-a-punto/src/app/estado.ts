import { signal, computed, effect } from '@preact/signals';
import { get, set } from 'idb-keyval';
import type { Datos, PC, Plan, Comprobacion } from '../nucleo/tipos.ts';
import { datosVacios, hoy, pcVacio, planVacio, sanear } from '../nucleo/tipos.ts';

declare const __COMPLETA__: boolean;
export const COMPLETA = __COMPLETA__;
const CLAVE = 'patilla-uno';

export const datos = signal<Datos>(datosVacios());
export const cargado = signal(false);
export const guardado = signal<'si' | 'guardando' | 'error'>('si');
export const aviso = signal<{ texto: string; deshacer?: () => void } | null>(null);
export const pc = computed<PC>(() => datos.value.pcs.find((p) => p.id === datos.value.activo) ?? datos.value.pcs[0]!);
export const plan = computed<Plan>(() => datos.value.planes[pc.value.id] ?? planVacio());
export const comprobaciones = computed<Comprobacion[]>(() => datos.value.comprobaciones[pc.value.id] ?? []);

let reloj = 0;
export function avisar(texto: string, deshacer?: () => void) { aviso.value = { texto, deshacer }; clearTimeout(reloj); reloj = window.setTimeout(() => (aviso.value = null), 7000); }

export function cambiarPc(f: (p: PC) => void) {
  const p = structuredClone(pc.value); f(p); p.actualizado = hoy();
  datos.value = { ...datos.value, pcs: datos.value.pcs.map((x) => (x.id === p.id ? p : x)) };
}
export function cambiarPlan(f: (p: Plan) => void) { const p = structuredClone(plan.value); f(p); datos.value = { ...datos.value, planes: { ...datos.value.planes, [pc.value.id]: p } }; }
export function guardarComprobacion(c: Comprobacion) {
  const max = COMPLETA ? 200 : 3;
  datos.value = { ...datos.value, comprobaciones: { ...datos.value.comprobaciones, [pc.value.id]: [c, ...comprobaciones.value].slice(0, max) } };
}
export function añadirPc(nuevo: PC = pcVacio('PC nuevo')) { datos.value = { ...datos.value, activo: nuevo.id, pcs: [...datos.value.pcs, nuevo] }; }
export function quitarPc(id: string) {
  const antes = datos.value; const pcs = antes.pcs.filter((p) => p.id !== id); if (!pcs.length) return;
  datos.value = { ...antes, pcs, activo: antes.activo === id ? pcs[0]!.id : antes.activo }; avisar('PC quitado.', () => (datos.value = antes));
}

/** IndexedDB, con localStorage de reserva para navegadores que la bloquean al abrir el archivo desde el disco. */
async function leer(): Promise<unknown> {
  try { const v = await get(CLAVE); if (v) return v; } catch { /* seguimos con la reserva */ }
  try { return JSON.parse(localStorage.getItem(CLAVE) ?? 'null'); } catch { return null; }
}
let espera = 0;
export async function iniciar() {
  const d = sanear(await leer()); if (d) datos.value = d;
  cargado.value = true;
  let primera = true;
  effect(() => {
    const d2 = datos.value; if (primera) { primera = false; return; }
    guardado.value = 'guardando'; clearTimeout(espera);
    espera = window.setTimeout(async () => {
      let bien = false;
      try { await set(CLAVE, d2); bien = true; } catch { /* reserva */ }
      if (!bien) try { localStorage.setItem(CLAVE, JSON.stringify(d2)); bien = true; } catch { /* sin sitio donde guardar */ }
      guardado.value = bien ? 'si' : 'error';
    }, 250);
  });
}
export function exportarCopia() { bajar(`patilla-uno-${hoy()}.json`, JSON.stringify(datos.value, null, 1), 'application/json'); }
export function bajar(nombre: string, texto: string, tipo = 'text/plain') {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texto], { type: tipo + ';charset=utf-8' })); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* Navegación por almohadilla: funciona igual en la web y abriendo el archivo desde el disco. */
const partes = () => decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/').filter(Boolean);
export const ruta = signal<string[]>(partes());
addEventListener('hashchange', () => { ruta.value = partes(); scrollTo(0, 0); requestAnimationFrame(() => document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })); });
export const ir = (r: string) => { location.hash = '#/' + r; };

export const tema = signal<'claro' | 'oscuro'>((() => { try { const t = localStorage.getItem('tema'); if (t === 'claro' || t === 'oscuro') return t; } catch { /* sin permiso */ } return matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro'; })());
effect(() => { document.documentElement.dataset.tema = tema.value; });
export function cambiarTema() { tema.value = tema.value === 'claro' ? 'oscuro' : 'claro'; try { localStorage.setItem('tema', tema.value); } catch { /* sin permiso */ } }
