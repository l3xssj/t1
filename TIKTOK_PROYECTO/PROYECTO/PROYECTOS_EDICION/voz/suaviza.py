"""Baja los carraspeos y las respiraciones que la voz deja casi tan altos como las palabras. No toca ninguna palabra ni cambia los tiempos.
Uso: suaviza.py carpeta_voz   (la primera vez guarda la voz de partida en carpeta_voz/antes y siempre trabaja desde ahí)"""
import sys, os, shutil, numpy as np, soundfile as sf
V = sys.argv[1]; os.makedirs(V + '/antes', exist_ok=True)
# vídeo: [(desde, hasta, dB)]  en segundos
T = {
 'PCA-002': [(13.86, 14.33, -5), (19.80, 20.17, -15)], 'PCA-004': [(15.02, 15.27, -15)], 'PCA-005': [(4.02, 4.65, -15)], 'PCA-008': [(2.42, 2.71, -15)],
 'PCA-010': [(1.94, 2.55, -5)], 'PCA-012': [(10.06, 10.56, -12)], 'PCA-016': [(4.20, 4.53, -15)], 'PCA-019': [(8.87, 9.20, -15), (27.95, 28.31, -6)],
 'PCA-021': [(16.40, 17.05, -15)], 'PCA-023': [(8.72, 9.35, -15), (26.39, 26.72, -5)], 'PCA-025': [(5.11, 5.46, -15), (20.92, 21.45, -5)],
 'PCA-026': [(28.03, 28.34, -15)], 'PCA-028': [(25.04, 25.50, -5)], 'PCA-029': [(24.31, 24.56, -15)],
}
db = lambda z: 20 * np.log10(np.sqrt(np.mean(z ** 2)) + 1e-9)
for i, L in T.items():
    f = f'{V}/{i}.wav'; a = f'{V}/antes/{i}.wav'
    if not os.path.exists(a): shutil.copy2(f, a)
    x, sr = sf.read(a, dtype='float64'); g = np.zeros(len(x))
    for s, t, d in L:
        n0, n1, r = int(s * sr), int(t * sr), int(.018 * sr); q = np.ones(n1 - n0); q[:r] = np.sin(np.linspace(0, np.pi / 2, r)) ** 2; q[-r:] = q[:r][::-1]; g[n0:n1] = np.minimum(g[n0:n1], d * q)
        # nivel en los bordes: tiene que ser bajo, señal de que no se corta ninguna palabra
        print(i, f'{s:.2f}-{t:.2f}  {d} dB  dentro {db(x[n0:n1]):.0f}  bordes {db(x[n0 - 240:n0 + 240]):.0f} / {db(x[n1 - 240:n1 + 240]):.0f} dB')
    sf.write(f, x * 10 ** (g / 20), sr, subtype='PCM_24')
