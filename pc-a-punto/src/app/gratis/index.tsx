/** Lo que se ve en la versión gratuita donde la completa añade funciones. Aquí no hay código de pago. */
import { signal } from '@preact/signals';
import type { Guia } from '../../contenido/guias.ts';
import type { Veredicto } from '../../nucleo/compat.ts';
import { Boton, euros, Icono, Titulo } from '../ui.tsx';
import { MARCA } from '../../marca/marca.ts';

declare const __VENTA__: string;
const enlace = '../completa.html';
export const GUIAS_EXTRA: Guia[] = [];
export const OPCIONES_EXTRA: { id: string; nombre: string }[] = [];
export const encabezado = signal({ titulo: '', autor: '' });
export const InformeExtra = (_: { venta: boolean; setVenta: (v: boolean) => void }) => null;
export const SeccionesExtra = (_: { v: Record<string, boolean>; venta: boolean }) => null;
export const ExtraVeredicto = (_: { v: Veredicto; pieza: string }) => null;
const TITULOS = ['Comprar un PC de segunda mano sin arrepentirte', 'Preparar tu PC para venderlo', 'Mantenimiento del año: 12 tareas cortas', 'Decidir qué mejora comprar primero'];
export const GuiasCerradas = () => <section class="cerradas"><h2><Icono n="candado" />En la versión completa</h2><ul>{TITULOS.map((t) => <li>{t}</li>)}</ul><Boton href={enlace}>Ver qué incluye</Boton></section>;
export function PlanPagina() {
  return <><Titulo sub="Aquí se apunta qué quieres cambiar, cuánto cuesta hoy y qué va antes.">Plan de mejora</Titulo><section class="cerradas"><p>El plan forma parte de la versión completa: lista de piezas con precio y prioridad, presupuesto, tareas, historial y varios PC. Se paga una vez, {euros(MARCA.precio)}, y funciona sin conexión.</p><p>Todo lo que ya usas aquí sigue siendo gratis, y los avisos de seguridad también.</p><Boton tipo="fuerte" href={enlace}>{__VENTA__ ? 'Ver la versión completa' : 'Ver qué tendrá la versión completa'}</Boton></section></>;
}
export const VariosPc = () => null;
