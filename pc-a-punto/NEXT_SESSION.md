# Para seguir otro día

## Qué decirle a Claude Code

Abre este repositorio y copia la frase que toque:

> Lee `pc-a-punto/NEXT_SESSION.md` y sigue con la primera tarea pendiente de `pc-a-punto/TASKS.md`.

> Ya he activado GitHub Pages en patilla-uno. Comprueba que la web funciona.

> Estos son los datos de mis vídeos: ___. ¿Qué cambiamos? Prepara el lote de febrero.

> Aquí tienes el audio de PCA-001 con otra voz. Ponlo en el vídeo.

> En el vídeo PCA-___ la palabra «___» suena mal. Corrígela y vuelve a generarlo.

## Cómo está todo (30 de diciembre de 2026)

| Parte | Estado |
|---|---|
| Aplicación gratis y completa | Hecha y probada |
| Web | Subida a `l3xssj/patilla-uno`. Falta activar GitHub Pages |
| Venta | Preparada y apagada |
| 30 vídeos | Hechos y revisados. Falta cambiar la voz, con los audios que pase Lex |
| Documentos | Hechos |
| Nombre | Patilla Uno. Falta mirar el registro de marcas |

Los detalles de las pruebas están en [PROGRESS.md](PROGRESS.md) y lo que no se ha podido comprobar, en [BLOCKERS.md](BLOCKERS.md).

## Rama

Todo está en `claude/nifty-johnson-12u1mu`, carpeta `pc-a-punto/`. Es el nombre antiguo del proyecto: se conserva para no romper enlaces.

## Para quien programe

```bash
cd pc-a-punto && npm ci && npm run comprobar
```

- **Vídeos:** los pasos están en [docs/VIDEO_PIPELINE.md](docs/VIDEO_PIPELINE.md). La carpeta de trabajo y el modelo de voz no están en el repositorio: hay que volver a descargarlos.
- Los tiempos de cada palabra sí se guardan, en `videos/PCA-xxx/Tiempos.json`.
- **Una página se rompe si** se cambia el `id` de una guía, un diagnóstico o una palabra del glosario: las pruebas lo detectan.
- `dist/` no se guarda en Git. Lo que se entrega está en `entrega/`: vuelve a copiarlo después de construir.
- Con `venta.activa: true` la construcción exige todos los datos legales. Es a propósito.

## Archivos principales

`src/nucleo/` (reglas), `src/contenido/` (textos), `src/app/` (pantallas), `sitio/` (web), `marketing/short-form/` (vídeos), `config.json` (dirección, venta y datos legales).
