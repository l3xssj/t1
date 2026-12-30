# Proyecto editable

Los vídeos se montan con código: cada plano empieza en una palabra del audio, así que si cambias un texto o una escena el resto se recoloca solo.

## Archivos

| Archivo | Para qué sirve |
| --- | --- |
| `videos.mjs` | El montaje: qué se ve en cada frase de cada vídeo |
| `publicacion.mjs` | Orden, títulos de portada, descripciones, etiquetas y notas |
| `textos.json` | La transcripción exacta de cada audio |
| `motor.js`, `escenas.js`, `dibujos.js`, `estilo.css` | La cámara, las pantallas, los dibujos y el estilo |
| `monta.mjs` | Genera la imagen |
| `mezcla.py` | Une la imagen, la voz y los efectos |
| `capturas.mjs` | Saca las capturas de la aplicación que se ven en los vídeos 13 y 30 |
| `publica.mjs` | Escribe subtítulos, descripciones y fichas |
| `comprueba.py` | Revisa cada vídeo terminado y transcribe lo que se oye |
| `voz/` | Limpieza de la voz y tiempos de cada palabra |
| `voz/nueva/` | Creación de voces libres y lectura de los guiones |
| `piezas_3d/` | Modelos y animaciones de las piezas (Blender 5.0) |

## Crear los audios con una voz nueva

Hace falta Python 3 con `qwen-tts` y PyTorch, y unos 9 GB libres para descargar los modelos. Con la voz 1:

```bash
python3 voz/nueva/lee.py ../RECURSOS/voces_nuevas/1-narrador.flac audios_nuevos ../../../pc-a-punto/marketing/short-form/voiceovers/guiones-txt/*.txt
```

Después hay que sacar los tiempos de cada palabra (`voz/alinea.py`), limpiar la voz (`voz/voz_final.py`) y volver a exportar.

## Volver a exportar un vídeo

Hace falta Node 22 con Playwright, FFmpeg y Python 3 con numpy, scipy, opencv-python y soundfile. Desde esta carpeta:

Prepara las piezas en 3D (solo la primera vez):

```bash
python3 piezas_3d/une.py torre sata m2 pareja m2encaja gpu gpulargo hdd modulos placa vuelo cpu ranuras ddr4 ddr5 fuente enchufes externo tpm tecla_Ctrl tecla_Mayús tecla_Esc tecla_Intro tecla_Win tecla_R tecla_V
```

Genera la imagen y las pistas de un vídeo:

```bash
node monta.mjs --sal salida --pistas PCA-001 && node monta.mjs --sal salida PCA-001
```

Añade la voz y los efectos:

```bash
python3 mezcla.py ../RECURSOS/voz salida salida terminados PCA-001
```

Genera la portada:

```bash
node monta.mjs --sal portadas --portadas PCA-001
```
