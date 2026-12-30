"""Une la voz con los sonidos de montaje (sintetizados aquí mismo, sin muestras de nadie) y con el vídeo mudo.
   Uso: mezcla.py carpeta_voz carpeta_pistas carpeta_video carpeta_salida PCA-001 …   La voz no se toca: los sonidos van unos 20 dB por debajo."""
import sys, json, subprocess, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 48000; R = np.random.default_rng(3); T = lambda s: np.arange(int(s * SR)) / SR; bp = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def paso(k):
    t = T(.42); n = R.standard_normal(len(t)); u = t / t[-1]; y = sum(bp(n, f, f * 1.9) * np.exp(-((u - c) / .2) ** 2) for f, c in ((260, .28), (520, .42), (1050, .52), (1900, .6))); return y * np.sin(np.pi * u) ** 1.4, (-.5 if k % 2 else .5)
def tecla(k):
    t = T(.16); y = np.zeros(len(t))
    for d, g, f in ((0, .5, 2900), (.022, 1., 2100), (.085, .28, 3300)): i = int(d * SR); q = t[:len(t) - i]; y[i:] += g * (R.standard_normal(len(q)) * np.exp(-q * 900) * .8 + np.sin(2 * np.pi * f * q) * np.exp(-q * 420) * .35 + np.sin(2 * np.pi * 172 * q) * np.exp(-q * 62) * .75)
    return bp(y, 90, 9000), 0
def clic(k):
    t = T(.12); y = np.zeros(len(t))
    for d, g in ((0, 1.), (.062, .55)): i = int(d * SR); q = t[:len(t) - i]; y[i:] += g * (R.standard_normal(len(q)) * np.exp(-q * 1500) + np.sin(2 * np.pi * 3600 * q) * np.exp(-q * 900) * .5 + np.sin(2 * np.pi * 760 * q) * np.exp(-q * 260) * .5)
    return bp(y, 300, 9000), .15
def toque(k):
    t = T(.18); f = 430 + 190 * np.exp(-t * 46); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 34) * np.minimum(1, t / .003), 0
NIVEL = dict(paso=-29, tecla=-19, clic=-22, toque=-26) # pico, en dBFS
def mezcla(i, voz, pistas, video, sal):
    v, sr = sf.read(next(f for f in (f'{voz}/{i}.wav', f'{voz}/{i}.flac') if os.path.exists(f)), dtype='float64'); assert sr == SR; v = v if v.ndim == 1 else v.mean(1); m = np.zeros((len(v), 2)); L = json.load(open(f'{pistas}/{i}.sonidos.json'))
    for k, s in enumerate(L):
        y, p = globals()[s['q']](k); y = y / np.abs(y).max() * 10 ** (NIVEL[s['q']] / 20); a = max(0, int(s['t'] * SR)); y = y[:len(v) - a]; m[a:a + len(y), 0] += y * (1 - max(0, p)); m[a:a + len(y), 1] += y * (1 + min(0, p))
    x = m + v[:, None]; pico = np.abs(x).max(); x *= 10 ** (-1.7 / 20); os.makedirs(sal, exist_ok=True); w = f'{pistas}/{i}.mezcla.wav'; sf.write(w, x, SR, subtype='PCM_24')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{video}/{i}.video.mp4', '-i', w, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', '-map_metadata', '-1', f'{sal}/{i}.mp4'], check=True); print(i, len(L), 'sonidos', round(20 * np.log10(pico), 1), 'dB de pico', flush=True)
if __name__ == '__main__': voz, pistas, video, sal = sys.argv[1:5]; [mezcla(i, voz, pistas, video, sal) for i in sys.argv[5:]]
