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
| `piezas_3d/` | Modelos y animaciones de las piezas (Blender 5.0) |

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
