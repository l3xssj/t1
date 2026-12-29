"""Escucha cada voz con un reconocedor (faster-whisper, local) y compara con el guion. Uso: python oir.py carpeta_voz hilos PCA-001 ..."""
import sys, json, re, wave, unicodedata, difflib
import numpy as np
from faster_whisper import WhisperModel
d, hilos, *ids = sys.argv[1:]; W = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=int(hilos))
def audio(f):
    w = wave.open(f); a = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype('float32') / 32768; r = w.getframerate(); a = a.reshape(-1, w.getnchannels()).mean(1); n = int(len(a) * 16000 / r); return np.interp(np.arange(n) * r / 16000, np.arange(len(a)), a).astype('float32')
norm = lambda s: re.sub(r'[^a-z0-9ñ ]', ' ', unicodedata.normalize('NFD', s.lower().replace('ñ', '\0')).encode('ascii', 'ignore').decode().replace('\0', 'ñ')).split()
for i in ids:
    j = json.load(open(f'{d}/{i}.json')); s, _ = W.transcribe(audio(f'{d}/{i}.wav'), language='es', beam_size=1, condition_on_previous_text=False); s = list(s); t = ' '.join(x.text.strip() for x in s); a, b = norm(j['texto']), norm(t); m = difflib.SequenceMatcher(None, a, b, autojunk=False)
    print(json.dumps(dict(id=i, acierto=round(2 * sum(x.size for x in m.get_matching_blocks()) / (len(a) + len(b)), 3), dudas=[(' '.join(a[p:q]), ' '.join(b[r:u])) for o, p, q, r, u in m.get_opcodes() if o != 'equal']), ensure_ascii=False), flush=True)
