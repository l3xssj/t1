"""La voz elegida lee los guiones. Uso: lee.py referencia.flac carpeta_salida guion.txt [guion.txt…]
Tarda unas cuatro veces lo que dura el audio en un ordenador sin tarjeta gráfica."""
import sys, os, re, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
AQUI = os.path.dirname(os.path.abspath(__file__)); RT = open(AQUI + '/../../../RECURSOS/voces_nuevas/texto_de_referencia.txt').read()
ref, sal, *G = sys.argv[1:]; os.makedirs(sal, exist_ok=True); torch.manual_seed(1)
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.bfloat16); x, r = sf.read(ref); P = m.create_voice_clone_prompt(ref_audio=(x, r), ref_text=RT)
for k in range(0, len(G), 3): # de tres en tres
    B = G[k:k + 3]; W, sr = m.generate_voice_clone(text=[re.sub(r'\s+', ' ', open(f).read()).strip() for f in B], language=["Spanish"] * len(B), voice_clone_prompt=P * len(B))
    for f, w in zip(B, W): n = os.path.basename(f)[:-4]; sf.write(f'{sal}/{n}.wav', w, sr); print(n, round(len(w) / sr, 1), 's', flush=True)
