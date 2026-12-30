# Para seguir otro día

## Qué decirle a Claude Code

Abre este repositorio y copia la frase que toque:

> Lee `pc-a-punto/NEXT_SESSION.md` y sigue con la primera tarea pendiente de `pc-a-punto/TASKS.md`.

> El nombre definitivo es «___». Cámbialo en la aplicación, la web y los vídeos, y vuelve a generarlo y revisarlo todo.

> Publica PC a Punto en un repositorio nuevo llamado ___ y añade los enlaces a los textos de los vídeos.

> Estos son los datos de mis vídeos: ___. ¿Qué cambiamos? Prepara el lote de febrero.

> En el vídeo PCA-___ la palabra «___» suena mal. Corrígela y vuelve a generarlo.

## Cómo está todo (30 de diciembre de 2026)

| Parte | Estado |
|---|---|
| Aplicación gratis y completa | Hecha y probada |
| Web | Hecha, sin publicar |
| Venta | Preparada y apagada |
| 30 vídeos | Hechos y revisados, sin publicar |
| Documentos | Hechos |
| Nombre | Provisional. Riesgo alto de confusión |

Los detalles de las pruebas están en [PROGRESS.md](PROGRESS.md) y lo que no se ha podido comprobar, en [BLOCKERS.md](BLOCKERS.md).

## Rama

Todo está en `claude/nifty-johnson-12u1mu`, carpeta `pc-a-punto/`.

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
