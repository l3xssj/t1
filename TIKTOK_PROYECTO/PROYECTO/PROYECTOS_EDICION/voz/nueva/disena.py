"""Crea una voz nueva a partir de una descripción (Qwen3-TTS VoiceDesign, licencia Apache 2.0). No parte de ninguna grabación.
Uso: disena.py semilla clave [clave…]   -> referencia_clave_N.wav
Las tres voces de RECURSOS/voces_nuevas salieron de 'narrador', 'joven' y 'chica'. El acento no sale siempre: hay que probar varias semillas y medirlo con zeta.py."""
import sys, os, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
AQUI = os.path.dirname(os.path.abspath(__file__)); T = open(AQUI + '/../../../RECURSOS/voces_nuevas/texto_de_referencia.txt').read()
ES = "Peninsular Spanish (es-ES) accent from Spain, not Latin American. Interdental theta for z and ce/ci."
D = {'narrador': f"Male, 30 years old, {ES} Documentary narrator, warm and confident.",
     'joven': "西班牙本土卡斯蒂利亚口音的年轻男性，来自马德里，把 z 和 c 发成齿间音 θ，语气自然亲切，节奏明快清晰。",
     'chica': f"Female, 28 years old, {ES} Bright, friendly and natural, like explaining a computer trick to a friend. Lively pace, clear diction."}
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.bfloat16); torch.manual_seed(int(sys.argv[1])); K = sys.argv[2:]
W, sr = m.generate_voice_design(text=[T] * len(K), language=["Spanish"] * len(K), instruct=[D[k] for k in K])
for j, (k, w) in enumerate(zip(K, W)): sf.write(f'referencia_{k}_{j}.wav', w, sr); print(k, round(len(w) / sr, 1), 's')
