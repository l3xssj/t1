"""Revisa cada audio recién grabado: transcripción contra el guion, palabras mal alineadas, tono, parecido con la voz elegida y ruidos sueltos.
Uso: revisa.py carpeta_audios referencia.wav salida.json ID…   (antes hay que pasar alinea.py; el acento se mide con zeta.py)"""
import sys, os, re, json, subprocess, difflib, unicodedata, warnings, numpy as np, torch; warnings.filterwarnings('ignore')
import torchaudio
if not hasattr(torchaudio, 'list_audio_backends'): torchaudio.list_audio_backends = lambda: ['soundfile']
from faster_whisper import WhisperModel
from speechbrain.inference.speaker import EncoderClassifier
torch.set_num_threads(2); D, REF, SAL, *IDS = sys.argv[1:]; AQUI = os.path.dirname(os.path.abspath(__file__)); TX = {x['id']: x['texto'] for x in json.load(open(AQUI + '/../../textos.json'))}
W = WhisperModel('turbo', device='cpu', compute_type='int8', cpu_threads=2); C = EncoderClassifier.from_hparams('speechbrain/spkrec-ecapa-voxceleb', savedir=os.environ.get('ECAPA', 'ecapa'))
lee = lambda f, r: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(r), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
def huella(f): e = C.encode_batch(torch.tensor(lee(f, 16000))[None])[0, 0].detach().numpy(); return e / np.linalg.norm(e)
def n(s): return re.sub('[^a-zñ0-9]', '', ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if not unicodedata.combining(c)))
H = huella(REF); out = {}
for i in IDS:
    f = next(f'{D}/{i}{e}' for e in ('.wav', '.flac', '.mp3') if os.path.exists(f'{D}/{i}{e}')); x = lee(f, 24000); P = json.load(open(f'{D}/{i}.tiempos.json'))['pal']; r = {}
    s, _ = W.transcribe(lee(f, 16000), language='es', beam_size=3, condition_on_previous_text=False, initial_prompt='PC, SSD, NVMe, SATA, M.2, Windows, BIOS, TPM, FPS, GPU, VRAM, DLSS, FSR, XeSS, dxdiag, msinfo32, Patilla Uno.'); t = ' '.join(q.text.strip() for q in s)
    A, B = n(TX[i]), n(t); r['oido'] = t; r['dif'] = [(A[max(0, a - 6):b + 4], B[max(0, c - 6):d + 4]) for o, a, b, c, d in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes() if o != 'equal']
    r['flojas'] = [(p['w'], p['ini'], p['sc']) for p in P if p['sc'] < .6]; r['parecido'] = round(float(huella(f) @ H), 2)
    L = []
    for a in range(0, len(x) - 1536, 480):
        w = x[a:a + 1536] * np.hanning(1536)
        if (w ** 2).mean() < 1e-4: continue
        c = np.fft.irfft(np.abs(np.fft.rfft(w, 6144)) ** 2); q = c[60:345]; j = q.argmax()
        if q[j] > .45 * c[0]: L.append(24000 / (j + 60))
    r['tono'] = round(float(np.median(L))); r['dur'] = round(len(x) / 24000, 1); r['ritmo'] = round(len(B) / (P[-1]['fin'] - P[0]['ini']), 1)
    e = 20 * np.log10(np.sqrt((x[:len(x) // 240 * 240].reshape(-1, 240) ** 2).mean(1)) + 1e-6); ref = np.median(np.concatenate([e[int(p['ini'] * 100):max(int(p['ini'] * 100) + 1, int(p['fin'] * 100))] for p in P])); R = []
    for p, q in zip(P, P[1:]):
        j, z = int(p['fin'] * 100), int(q['ini'] * 100)
        while j < z - 4 and e[j:j + 4].max() > ref - 22: j += 1
        g = e[j:z - 6]; al = np.where(g > ref - 14)[0]
        if len(al) >= 3: R.append((p['w'], q['w'], round((j + al[0]) / 100, 2), round((j + al[-1]) / 100, 2), round(float(g.max() - ref))))
    r['ruidos'] = R; r['pausas'] = [(p['w'], round(q['ini'] - p['fin'], 2)) for p, q in zip(P, P[1:]) if q['ini'] - p['fin'] > (1.3 if p['w'][-1] in '.?!:…' else .6)]
    out[i] = r; print(i, r['dur'], 's tono', r['tono'], 'voz', r['parecido'], 'letras/s', r['ritmo'], '| dif', r['dif'], '| flojas', r['flojas'], '| ruidos', R, '| pausas', r['pausas'], flush=True)
json.dump(out, open(SAL, 'w'), ensure_ascii=False, indent=1)
