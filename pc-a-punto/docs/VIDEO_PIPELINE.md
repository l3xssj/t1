# Cómo se hacen los vídeos

Todo es local y gratis. Se cambia un guion y se vuelve a generar el vídeo.

```
guion → voz con la hora de cada palabra → dibujo de cada fotograma → vídeo → revisión → paquete
```

| Paso | Archivo | Qué hace |
|---|---|---|
| 1. Guion | `scripts/2027-01-lanzamiento.mjs` | Texto, escenas, fuentes y descripción de cada vídeo |
| 2. Pronunciación | `voiceovers/pronunciacion.json` | Cómo se lee cada sigla (NVMe, msinfo32…) |
| 3. Voz y tiempos | `herramientas/voz.py` | Voz, subtítulos sincronizados y sonidos suaves propios |
| 4. Imagen | `templates/` + `herramientas/render.mjs` | Dibuja 30 fotogramas por segundo y los une con FFmpeg |
| 5. Capturas | `herramientas/capturas-app.mjs` | Pantallas reales de la aplicación |
| 6. Paquete | `herramientas/paquete.mjs` | Carpeta de cada vídeo, calendario, textos y fuentes |
| 7. Revisión | `herramientas/revisar.py` | Comprueba el MP4 terminado |

## Escribir un guion

En el texto que se dice (`di`):

- `*palabra*` sale destacada en los subtítulos.
- `^` marca el momento en que pasa algo en pantalla.
- `[lo que se lee|lo que se dice]` para números y siglas.

Tipos de escena: `gancho`, `dibujo`, `win` (ventana de Windows), `teclas`, `buscar`, `lista`, `comparar`, `dato`, `aviso`, `app`, `cierre`. Los dibujos están en `templates/dibujos.js`.

## Preparar el equipo (una vez)

Hace falta Node 22, FFmpeg, Python 3.11 y Playwright con Chromium. La voz se descarga de [rhasspy/piper-voices](https://huggingface.co/rhasspy/piper-voices): `es_ES-davefx-medium`.

```bash
python -m venv voz && voz/bin/pip install piper-tts faster-whisper onnx
```

Después hay que preparar el modelo para que diga cuánto dura cada sonido. Así se sincronizan los subtítulos:

```bash
voz/bin/python -m piper.patch_voice_with_alignment davefx-a.onnx
```

## Generar

Desde `marketing/short-form/`:

```bash
node herramientas/exportar.mjs trabajo/guiones.json
```

```bash
python herramientas/voz.py trabajo/guiones.json trabajo/voz davefx-a.onnx
```

```bash
node herramientas/render.mjs trabajo/guiones.json trabajo/voz trabajo/mp4
```

```bash
node herramientas/render.mjs trabajo/guiones.json trabajo/voz trabajo/portadas --portadas
```

```bash
node herramientas/paquete.mjs trabajo/voz trabajo/mp4 trabajo/portadas
```

```bash
python herramientas/revisar.py videos 2 reports/revision.jsonl PCA-001 PCA-002
```

Para uno solo, añade su número al final de los pasos de voz y de imagen. Un vídeo tarda unos 40 segundos en una máquina de 4 núcleos; los 30, unos 10 minutos con tres procesos a la vez.

**Sin instalar nada:** pídeselo a Claude Code en este repositorio. [NEXT_SESSION.md](../NEXT_SESSION.md) tiene la frase exacta.

## Cada mes

1. Mirar el informe y elegir 14–30 temas.
2. Buscar la fuente de cada dato antes de escribir.
3. Escribir los guiones y oír dos o tres voces.
4. Generar, revisar y programar con 14 días de margen.

## Licencias

| Pieza | Licencia | Uso comercial |
|---|---|---|
| Voz `es_ES-davefx-medium` | Datos CC0 | Sí |
| Piper (el programa) | GPL. Solo se usa como herramienta; no se distribuye | Sí |
| Tipografía Archivo | SIL OFL 1.1 | Sí |
| Dibujos, ventanas y sonidos | Propios | Sí |
| Música | Ninguna | — |

No hay música a propósito: evita reclamaciones. En TikTok e Instagram puedes añadir un sonido de su biblioteca comercial a volumen muy bajo.
