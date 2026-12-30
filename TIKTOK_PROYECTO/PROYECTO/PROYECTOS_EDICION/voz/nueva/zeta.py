"""¿Pronuncia la zeta? Compara el brillo (centro de energía 1-11 kHz) y la fuerza de c/z con los de la s. Uso: zeta.py texto audio…"""
import sys, re, subprocess, numpy as np, torch, torchaudio
from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor
torch.set_num_threads(2); M = 'jonatasgrosman/wav2vec2-large-xlsr-53-spanish'; P = Wav2Vec2Processor.from_pretrained(M); W = Wav2Vec2ForCTC.from_pretrained(M).eval(); V = P.tokenizer.get_vocab(); bl = P.tokenizer.pad_token_id
T = re.sub(r'[^a-záéíóúüñ ]', ' ', open(sys.argv[1]).read().lower().replace('\n', ' ')); T = re.sub(r' +', ' ', T).strip()
lee = lambda f, r: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(r), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
for f in sys.argv[2:]:
    x = lee(f, 16000); y = lee(f, 24000)
    with torch.inference_mode(): em = torch.log_softmax(W(P(x, sampling_rate=16000, return_tensors='pt').input_values).logits, -1)
    K = [(j, c) for j, c in enumerate(T.replace(' ', '|')) if c in V]; al, sc = torchaudio.functional.forced_align(em, torch.tensor([[V[c] for _, c in K]]), blank=bl); sp = torchaudio.functional.merge_tokens(al[0], sc[0].exp(), blank=bl); r = len(x) / 16000 / em.shape[1]
    R = {'z': [], 's': []}
    for (j, c), s in zip(K, sp):
        k = 'z' if c == 'z' or (c == 'c' and T[j + 1:j + 2] in tuple('eiéí')) else 's' if c == 's' else None
        if not k: continue
        a, b = int((s.start * r - .02) * 24000), int((s.end * r + .05) * 24000); w = y[max(a, 0):b]
        if len(w) < 600: continue
        F = np.abs(np.fft.rfft(w * np.hanning(len(w)))) ** 2; h = np.fft.rfftfreq(len(w), 1 / 24000); q = (h > 3000) & (h < 11000); R[k].append((10 * np.log10(F[q].sum() / len(w) + 1e-12), (F[q] * h[q]).sum() / F[q].sum()))
    z, s = np.median(R['z'], 0), np.median(R['s'], 0); print(f'{f}: zeta {len(R["z"])} {z.round(1)}  ese {len(R["s"])} {s.round(1)}  la zeta es {s[0] - z[0]:.1f} dB más floja')
