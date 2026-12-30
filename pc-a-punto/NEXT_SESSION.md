# Para seguir otro día

## Qué decirle a Claude Code

Abre este repositorio y copia la frase que toque:

> Lee `pc-a-punto/NEXT_SESSION.md` y sigue con la primera tarea pendiente de `pc-a-punto/TASKS.md`.

> Estos son los datos de mis vídeos: ___. ¿Qué cambiamos? Prepara el lote de febrero.

> En el `VIDEO_07`, en el segundo 12, quiero cambiar ___. Hazlo y vuelve a exportarlo.

> Aquí tienes otro audio para el `VIDEO_07`. Ponlo en su sitio.

## Cómo está todo (30 de diciembre de 2026)

| Parte | Estado |
|---|---|
| Aplicación gratis y completa | Hecha y probada |
| Web | Publicada en https://l3xssj.github.io/patilla-uno/ |
| Venta | Preparada y apagada |
| 30 vídeos | Montados en [TIKTOK_PROYECTO](../TIKTOK_PROYECTO/LEEME.md). **No se pueden publicar aún:** la voz es del plan gratuito de ElevenLabs, sin uso comercial. Falta que Lex elija voz nueva |
| Documentos | Hechos |
| Nombre | Patilla Uno. Falta mirar el registro de marcas |

Los detalles de las pruebas están en [PROGRESS.md](PROGRESS.md) y lo que no se ha podido comprobar, en [BLOCKERS.md](BLOCKERS.md).

## Rama

Todo está en `claude/nifty-johnson-12u1mu`. La aplicación, la web y los documentos, en `pc-a-punto/`: es el nombre antiguo del proyecto y se conserva para no romper enlaces. Los vídeos, en `TIKTOK_PROYECTO/`.

## Para quien programe

```bash
cd pc-a-punto && npm ci && npm run comprobar
```

- **Vídeos de TikTok:** cómo volver a exportar está en [PROYECTOS_EDICION](../TIKTOK_PROYECTO/PROYECTO/PROYECTOS_EDICION/LEEME.md).
- **Primera versión de los vídeos** (sustituida): [docs/VIDEO_PIPELINE.md](docs/VIDEO_PIPELINE.md). La carpeta de trabajo y el modelo de voz no están en el repositorio: hay que volver a descargarlos.
- Los tiempos de cada palabra sí se guardan, en `videos/PCA-xxx/Tiempos.json`.
- **Una página se rompe si** se cambia el `id` de una guía, un diagnóstico o una palabra del glosario: las pruebas lo detectan.
- `dist/` no se guarda en Git. Lo que se entrega está en `entrega/`: vuelve a copiarlo después de construir.
- Con `venta.activa: true` la construcción exige todos los datos legales. Es a propósito.

## Archivos principales

`src/nucleo/` (reglas), `src/contenido/` (textos), `src/app/` (pantallas), `sitio/` (web), `marketing/short-form/` (primera versión de los vídeos), `../TIKTOK_PROYECTO/` (versión final), `config.json` (dirección, venta y datos legales).
