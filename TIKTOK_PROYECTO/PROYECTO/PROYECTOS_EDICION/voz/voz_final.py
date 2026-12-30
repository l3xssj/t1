"""Prepara la voz: quita silencios que sobran (sin acelerar), iguala el timbre y el volumen entre vídeos y recalcula los tiempos.
Uso: voz_final.py -1 1 (calcula el timbre medio) y después voz_final.py k n [ID…]   -> salida/PCA-xxx.wav (48 kHz) + salida/PCA-xxx.json"""
import sys, json, re, subprocess, glob, os, numpy as np
from scipy.signal import firwin2, fftconvolve, welch
from scipy.io import wavfile
A = os.path.dirname(os.path.abspath(__file__)) + '/'; S = os.environ.get('AUDIOS', A + '../../../ORIGINALES/AUDIOS_VOZ_1') + '/'; O = os.environ.get('VOZ', A + '../../RECURSOS/voz') + '/'; audio = lambda i: next(S + i + e for e in ('.wav', '.flac', '.mp3') if os.path.exists(S + i + e)); os.makedirs(O, exist_ok=True); SR = 48000; k, n = int(sys.argv[1]), int(sys.argv[2])
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-af', 'aresample=resampler=soxr', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
IDS = sys.argv[3:] or sorted(json.load(open(A + 'guion.json')))
BAN = np.geomspace(90, 12000, 30)
def espectro(x): # nivel medio por tercios de octava, solo donde hay voz
    e = np.sqrt(np.convolve(x ** 2, np.ones(2400) / 2400, 'same')); w, p = welch(x[e > .02], SR, nperseg=4096); q = np.array([10 * np.log10(p[(w > b / 1.16) & (w < b * 1.16)].mean() + 1e-14) for b in BAN]); return q - q[(BAN > 200) & (BAN < 4000)].mean()
if not os.path.exists(O + 'media.npy') and k == -1: # curva media de los 30
    M = np.array([espectro(lee(audio(i))) for i in IDS]); np.save(O + 'media.npy', np.median(M, 0)); np.save(O + 'todas.npy', M); print('curva media lista', np.round(np.abs(M - np.median(M, 0)).mean(1), 1)); sys.exit()
MED = np.load(O + 'media.npy')
TOPE = {'escena': .42, 'frase': .36, 'coma': .27, 'nada': .2}
for i in IDS[k::n]:
    x = lee(audio(i)); P = json.load(open(S + i + '.tiempos.json'))['pal']; e = 20 * np.log10(np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, 'same')) + 1e-9)
    voz = np.percentile(e, 80); mudo = e < voz - 34 # silencio de verdad: 34 dB por debajo de la voz
    cortes = [] # (desde, hasta) en muestras que se quitan
    ini0 = P[0]['ini']; a = max(0, int((ini0 - .12) * SR)); z = np.flatnonzero(~mudo)[0]; a = max(0, min(a, z - int(.03 * SR))); cortes.append((0, a))
    for p, q in zip(P, P[1:]):
        g0, g1 = int((p['fin'] - .02) * SR), int((q['ini'] + .02) * SR); s = np.flatnonzero(~mudo[g0:g1]); m = mudo[g0:g1]
        # tramo mudo más largo dentro del hueco
        d = np.diff(np.concatenate([[0], m.astype(int), [0]])); a_, b_ = np.flatnonzero(d == 1), np.flatnonzero(d == -1)
        if not len(a_): continue
        j = np.argmax(b_ - a_); u0, u1 = g0 + a_[j], g0 + b_[j]; tope = TOPE['escena' if p['e'] != q['e'] else 'frase' if re.search(r'[.?!…:]»?$', p['w']) else 'coma' if p['w'][-1] == ',' else 'nada']
        if p['w'].endswith('…'): tope = .6
        sobra = (u1 - u0) - int(tope * SR)
        if sobra > int(.03 * SR): c = u0 + int((u1 - u0) * .45) - sobra // 2; c = max(u0 + int(.05 * SR), min(c, u1 - int(.05 * SR) - sobra)); cortes.append((c, c + sobra))
    f1 = np.flatnonzero(~mudo)[-1]; cortes.append((min(len(x), f1 + int(.1 * SR)), len(x)))
    tr = []; pos = 0; mapa = []
    for c0, c1 in cortes:
        if c0 > pos: mapa.append((pos, sum(len(t) for t in tr))); tr.append(x[pos:c0].copy())
        pos = c1
    F = int(.006 * SR); r = np.linspace(0, 1, F)
    for t in tr: t[:F] *= r; t[-F:] *= r[::-1]
    y = np.concatenate(tr); quit_ = (len(x) - len(y)) / SR
    def T(t): s = t * SR; b = [m for m in mapa if m[0] <= s] or [mapa[0]]; return round(max(0, (s - b[-1][0] + b[-1][1]) / SR), 3)
    dif = np.clip(MED - espectro(x), -4.5, 4.5) * .8; dif = np.convolve(np.pad(dif, 2, 'edge'), np.ones(5) / 5, 'valid'); fr = np.concatenate([[0, 40, 70], BAN, [16000, SR / 2]]); ga = 10 ** (np.concatenate([[-60, -30, -4], dif, [dif[-1], dif[-1]]]) / 20); h = firwin2(4095, fr / (SR / 2), ga); y = fftconvolve(y, h, 'same')
    y = np.concatenate([y, np.zeros(int(.62 * SR))]); y *= .5 / np.abs(y).max(); wavfile.write(O + f'.{i}.wav', SR, y.astype(np.float32))
    af = 'acompressor=threshold=-24dB:ratio=2.2:attack=12:release=160:knee=6:makeup=2'; r1 = subprocess.run(['ffmpeg', '-hide_banner', '-i', O + f'.{i}.wav', '-af', af + ',loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; J = json.loads(r1[r1.rindex('{'):r1.rindex('}') + 1])
    # ganancia fija hasta -14 LUFS y limitador para las puntas: la voz no «bombea»
    g = -14 - float(J['input_i']); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', O + f'.{i}.wav', '-af', f'{af},volume={g + .35:.2f}dB,aresample=192000,alimiter=limit=0.8:attack=4:release=60:level=0,aresample=48000', '-c:a', 'pcm_s24le', '-ar', '48000', O + f'{i}.wav'], check=True); os.remove(O + f'.{i}.wav')
    m2 = subprocess.run(['ffmpeg', '-hide_banner', '-i', O + f'{i}.wav', '-af', 'loudnorm=I=-14:TP=-1.5:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; J2 = json.loads(m2[m2.rindex('{'):m2.rindex('}') + 1])
    pal = [dict(w=p['w'], e=p['e'], en=p['en'], m=p['m'], fr=p['fr'], ini=T(p['ini']), fin=T(p['fin'])) for p in P]
    json.dump(dict(id=i, dur=round(len(y) / SR, 3), pal=pal), open(O + f'{i}.json', 'w'), ensure_ascii=False)
    print(i, f"{len(x)/SR:.1f} s -> {len(y)/SR:.1f} s  quitado {quit_:.2f}  LUFS {J['input_i']} -> {J2['input_i']}  pico {J2['input_tp']}  EQ {dif.min():.1f}/{dif.max():.1f}", flush=True)
