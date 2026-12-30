import '../marca/base.css';
import './estilo.css';
import { render } from 'preact';
import { useState } from 'preact/hooks';
import { aviso, avisar, cambiarTema, cargado, COMPLETA, datos, exportarCopia, guardado, iniciar, pc, ruta, tema } from './estado.ts';
import { Aviso, Boton, Icono, Texto, Titulo } from './ui.tsx';
import { MiPc } from './mipc.tsx';
import { Mejorar } from './mejorar.tsx';
import { Diagnostico } from './diagnostico.tsx';
import { Aprende, Glosario, Guias, GuiaVista } from './leer.tsx';
import { Informe } from './informe.tsx';
import { PlanPagina, VariosPc } from '#edicion';
import { logo, MARCA } from '../marca/marca.ts';
import { datosVacios, sanear } from '../nucleo/tipos.ts';
import { cambiarPc } from './estado.ts';

const NAV: [string, string, string][] = [['', 'Mi PC', 'pc'], ['diagnostico', 'Diagnóstico', 'diagnostico'], ['mejorar', 'Mejorar', 'mejorar'], ['plan', 'Plan', 'plan'], ['guias', 'Guías', 'guias'], ['aprende', 'Aprende', 'aprende'], ['informe', 'Informe', 'informe']];

function Ajustes() {
  const [error, setError] = useState('');
  const abrir = async (f?: File) => { if (!f) return; setError(''); try { const d = sanear(JSON.parse(await f.text())); if (!d) throw 0; const antes = datos.value; if (!COMPLETA) d.pcs = d.pcs.filter((p) => p.id === d.activo); datos.value = d; avisar('Copia recuperada.', () => (datos.value = antes)); } catch { setError('Ese archivo no es una copia de Patilla Uno o está dañado.'); } };
  return <><Titulo sub="Todo se guarda en este navegador. Si borras sus datos, se pierde: guarda una copia de vez en cuando.">Copia y ajustes</Titulo>
    <VariosPc />
    <section class="bloque"><h2>Nombre de este PC</h2><Texto etiqueta="Nombre" valor={pc.value.nombre} poner={(v) => cambiarPc((q) => { q.nombre = v || 'Mi PC'; })} /></section>
    <section class="bloque"><h2>Copia de tus datos</h2><div class="fila"><Boton tipo="fuerte" onClick={exportarCopia}>Guardar una copia</Boton><label class="btn suave">Recuperar una copia<input class="oculto" type="file" accept=".json,application/json" onChange={(e) => { void abrir(e.currentTarget.files?.[0]); e.currentTarget.value = ''; }} /></label></div>{error && <Aviso tipo="mal">{error}</Aviso>}<p class="nota">El archivo contiene tu ficha. Guárdalo donde guardarías cualquier documento tuyo.</p></section>
    <section class="bloque"><h2>Empezar de cero</h2><p>Borra la ficha, el plan y las comprobaciones de este navegador.</p><Boton onClick={() => { const antes = datos.value; datos.value = datosVacios(); avisar('Todo borrado.', () => (datos.value = antes)); }}>Borrar mis datos</Boton></section>
    <section class="bloque"><h2>Privacidad</h2><p>{MARCA.nombre} no tiene cuentas ni servidor propio. Lo que escribes no sale de tu equipo: puedes desconectar internet y seguir usándolo.</p></section></>;
}

function App() {
  const r = ruta.value[0] ?? '', [mas, setMas] = useState(false); const act = r === 'guia' ? 'guias' : r === 'glosario' ? 'aprende' : r;
  const pagina = r === 'diagnostico' ? <Diagnostico key={ruta.value[1]} /> : r === 'mejorar' ? <Mejorar /> : r === 'plan' ? <PlanPagina /> : r === 'guias' ? <Guias /> : r === 'guia' ? <GuiaVista key={ruta.value[1]} /> : r === 'aprende' ? <Aprende /> : r === 'glosario' ? <Glosario key={ruta.value[1]} /> : r === 'informe' ? <Informe /> : r === 'ajustes' ? <Ajustes /> : r === '' ? <MiPc /> : <Titulo atras={['#/', 'Mi PC']} sub="El enlace no existe o ha cambiado.">Aquí no hay nada</Titulo>;
  if (!cargado.value) return null;
  const enlace = ([id, n, i]: [string, string, string]) => <a href={`#/${id}`} aria-current={act === id ? 'page' : undefined} onClick={() => setMas(false)}><Icono n={i} /><span>{n}</span></a>;
  return <><a class="saltar" href="#contenido" onClick={(e) => { e.preventDefault(); document.querySelector<HTMLElement>('main h1')?.focus(); }}>Ir al contenido</a>
    <header class="barra no-imprimir"><a class="marca" href="#/" aria-label={`${MARCA.nombre}, ir a Mi PC`}><span dangerouslySetInnerHTML={{ __html: logo(34) }} /><b>{MARCA.nombre}</b></a>
      <nav class="nav" aria-label="Principal">{NAV.map(enlace)}</nav>
      <div class="barra-fin"><span class={`guardado ${guardado.value}`} role="status">{guardado.value === 'error' ? 'No se puede guardar' : guardado.value === 'guardando' ? 'Guardando' : 'Guardado'}</span><button type="button" class="redondo" onClick={cambiarTema} aria-label={tema.value === 'claro' ? 'Poner modo oscuro' : 'Poner modo claro'}><Icono n={tema.value === 'claro' ? 'luna' : 'sol'} /></button><a class="redondo" href="#/ajustes" aria-label="Copia y ajustes" aria-current={r === 'ajustes' ? 'page' : undefined}><Icono n="ajustes" /></a></div></header>
    <main id="contenido">{guardado.value === 'error' && <Aviso tipo="mal">Este navegador no deja guardar datos, quizá por estar en modo privado. Guarda una copia en <a href="#/ajustes">Copia y ajustes</a> antes de cerrar.</Aviso>}{pagina}</main>
    <nav class="nav-movil no-imprimir" aria-label="Principal">{NAV.slice(0, 3).map(enlace)}{enlace(NAV[4]!)}<button type="button" aria-expanded={mas} onClick={() => setMas(!mas)}><Icono n="menu" /><span>Más</span></button>{mas && <div class="mas-menu">{[NAV[3]!, NAV[5]!, NAV[6]!, ['ajustes', 'Copia y ajustes', 'ajustes'] as [string, string, string]].map(enlace)}</div>}</nav>
    <div class="avisador no-imprimir" role="status" aria-live="polite">{aviso.value && <div><span>{aviso.value.texto}</span>{aviso.value.deshacer && <button type="button" onClick={() => { aviso.value!.deshacer!(); aviso.value = null; }}>Deshacer</button>}</div>}</div></>;
}
void iniciar();
render(<App />, document.getElementById('app')!);
if (!COMPLETA && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => { /* sin modo sin conexión */ });
