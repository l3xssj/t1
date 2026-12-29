/** Nombre provisional: se cambia aquí y se vuelve a construir todo (app, web y vídeos). */
export const MARCA = { nombre: 'PC a Punto', eslogan: 'Tu PC, explicado sin complicaciones.', precio: 14.9 } as const;

export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Un chip visto desde arriba. El punto dorado es la marca de la patilla 1, la que dice cómo se coloca. */
export function logo(t = 32, o: { chip?: string; punto?: string } = {}): string {
  const c = o.chip ?? 'var(--mascara)', p = o.punto ?? 'var(--oro)';
  return `<svg width="${t}" height="${t}" viewBox="0 0 64 64" aria-hidden="true"><path d="M20 4v8M32 4v8M44 4v8M20 52v8M32 52v8M44 52v8M4 20h8M4 32h8M4 44h8M52 20h8M52 32h8M52 44h8" stroke="${c}" stroke-width="4.6" stroke-linecap="round" fill="none"/><rect x="11" y="11" width="42" height="42" rx="9" fill="${c}"/><circle cx="23.5" cy="23.5" r="6" fill="${p}"/></svg>`;
}

/** Trazos propios de 24×24. */
export const ICONOS: Record<string, string> = {
  pc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M9 10.5h6"/><circle cx="12" cy="16" r="1.6"/>',
  diagnostico: '<path d="M3 12h4l2.5-6 4.5 12 2.5-6H21"/>',
  mejorar: '<path d="M4 19h16M7 15l4-4 3 3 5-6"/><path d="M15 8h4v4"/>',
  aprende: '<path d="M4 5.5C6.5 4 9.5 4 12 5.5v14C9.5 18 6.5 18 4 19.5zM20 5.5C17.5 4 14.5 4 12 5.5v14c2.5-1.5 5.5-1.5 8 0z"/>',
  guias: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 1.6-2M4 12l1 1 1.6-2M4 18l1 1 1.6-2"/>',
  informe: '<path d="M6 3h8l4 4v14H6zM14 3v4h4"/><path d="M9 12h6M9 16h6"/>',
  plan: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>',
  ajustes: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  ok: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>',
  probable: '<circle cx="12" cy="12" r="9" stroke-dasharray="4 3"/><path d="M8 12.5l2.7 2.7L16 9.5"/>',
  duda: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1.900-1.1 1.8M12 16.8v.2"/>',
  mal: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
  aviso: '<path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.3v.2"/>',
  importar: '<path d="M12 4v11M8 11l4 4 4-4M5 20h14"/>',
  editar: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>',
  luna: '<path d="M19 14.5A8 8 0 1 1 9.5 5a6.5 6.5 0 0 0 9.5 9.5z"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
  buscar: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  mas: '<path d="M12 5v14M5 12h14"/>', cerrar: '<path d="M6 6l12 12M18 6L6 18"/>', abajo: '<path d="M6 9l6 6 6-6"/>', atras: '<path d="M15 5l-7 7 7 7"/>',
  candado: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  copiar: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  escudo: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
};
export const icono = (n: string, t = 22) => `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS[n] ?? ''}</svg>`;
