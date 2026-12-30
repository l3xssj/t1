"""Voz, tiempos de cada palabra y subtítulos.
Uso: v/bin/python voz.py guiones.json salida/ modelo.onnx [PCA-001 ...]
Marcas del guion:  *palabra* = destacada   ^ = momento en que pasa algo en pantalla   [lo que se lee|lo que se dice]
"""
import json, re, sys, wave, os
import numpy as np
from piper_tts import PiperVoice
from piper_tts.config import SynthesisConfig
guiones, salida, modelo, *solo = sys.argv[1:]
D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../voiceovers/pronunciacion.json')))
V = PiperVoice.load(modelo); SR = V.config.sample_rate; CFG = SynthesisConfig(length_scale=float(os.environ.get('RITMO', '1')), noise_scale=float(os.environ.get('RUIDO', '.3')), noise_w_scale=.333)
TOK = re.compile(r'\[([^\]|]+)\|([^\]]+)\]([^\s*^\[]*)|\^|\*|[^\s*^\[]+|\s+')

def decir(p):
    m = re.match(r'^([¿¡«(]*)(.*?)([.,;:?!…»)]*)$', p); a, n, z = m.groups()
    if p.rstrip('.,;?!…') in D: n = p.rstrip('.,;?!…'); z = p[len(n):]; return D[n] + z
    if n in D: return a + D[n] + z
    return p

def leer(txt):
    """Devuelve palabras: {d: lo que se lee, s: lo que se dice, k: destacada, c: marcas antes}"""
    out, k, c, pega = [], False, 0, False
    for m in TOK.finditer(txt):
        x = m.group(0)
        if x == '^': c += 1
        elif x == '*': k = not k
        elif x.isspace(): pega = False
        else:
            d, s = (m.group(1) + m.group(3), m.group(2) + m.group(3)) if m.group(1) else (x, None)
            if pega: out[-1]['d'] += d; out[-1]['s'] = out[-1]['s'] + (s or d) if m.group(1) is None and re.match(r'^[^\w]+$', d) else decir(out[-1]['d']); out[-1]['k'] |= k; out[-1]['c'] += c; c = 0
            else: out.append(dict(d=d, s=s or decir(d), k=k, c=c)); c = 0
            pega = True
    return out

def recorta(a, um=.008):
    i = np.flatnonzero(np.abs(a) > um); return (0, len(a)) if not len(i) else (max(0, i[0] - int(.02 * SR)), min(len(a), i[-1] + int(.05 * SR)))

def frase(ps):
    """Sintetiza una frase y reparte el tiempo entre sus palabras."""
    txt = ' '.join(p['s'] for p in ps); ch = list(V.synthesize(txt, CFG, include_alignments=True)); audio = np.concatenate([c.audio_float_array for c in ch]); t = 0; grupos = [[None, None]]
    for c in ch:
        for a in c.phoneme_alignments or []:
            n = a.num_samples
            if a.phoneme == ' ': grupos[-1][1] = grupos[-1][1] if grupos[-1][1] is not None else t; grupos.append([None, None])
            elif a.phoneme not in '^$_.,;:?!¿¡…': grupos[-1][0] = t if grupos[-1][0] is None else grupos[-1][0]; grupos[-1][1] = t + n
            t += n
        grupos.append([None, None])
    grupos = [g for g in grupos if g[0] is not None]; dichas = [w for p in ps for w in p['s'].split()]; i0, i1 = recorta(audio)
    if len(grupos) == len(dichas): exacto = True
    else:
        exacto = False; pesos = np.array([len(w) + 1.5 for w in dichas], float); b = np.concatenate([[0], np.cumsum(pesos) / pesos.sum()]); a0, a1 = (grupos[0][0], grupos[-1][1]) if grupos else (i0, i1); grupos = [[a0 + b[i] * (a1 - a0), a0 + b[i + 1] * (a1 - a0)] for i in range(len(dichas))]
    j = 0; res = []
    for p in ps:
        n = len(p['s'].split()); res.append((max(0, (grupos[j][0] - i0)) / SR, max(0, (grupos[j + n - 1][1] - i0)) / SR)); j += n
    return audio[i0:i1], res, exacto

FLOJAS = set('el la los las un una unos unas de del al a en con por para sin y e o u ni que qué si no su sus tu tus te se lo le les me mi es son está muy más como cómo cada ese esa eso este esta esto entre hacia desde hasta sobre cuando donde ya solo casi hay puede pueden suele suelen tiene tienen ha han he era the bajo dos tres cuatro'.split())
def subtitular(ps):
    """Trozos cortos: de todas las formas de partir la frase, la que no deja un artículo o una preposición colgando."""
    n = lambda l: sum(len(p['d']) + 1 for p in l) - 1
    def coste(i, j):
        l = ps[i:j]; largo = n(l); dur = l[-1]['fin'] - l[0]['ini']; u = l[-1]['d']; c = 1.0
        if largo > 40: return 1e6 + largo
        if any(re.search(r'[.?!…]$', p['d']) for p in l[:-1]): c += 7  # dos frases en un mismo rótulo
        if any(re.search(r'[,:]$', p['d']) for p in l[:-1]): c += .8
        if largo < 14: c += (14 - largo) * .22
        if dur < .7: c += (.7 - dur) * 9
        if j < len(ps):
            if re.search(r'[.?!…]$', u): c -= 1
            elif re.search(r'[,:]$', u): c -= .6
            elif u.lower().strip('¿¡«»"') in FLOJAS: c += 5
            else: c += 1.2
            if ps[j]['d'].lower().strip('.,:?!…') in ('duro', 'viejo', 'externo', 'seguro', 'base', 'canal', 'mano'): c += 4  # «disco duro», «placa base»
            if ps[j - 1]['k'] and ps[j]['k'] and not re.search(r'[.,:?!…]$', u): c += 3  # no partir lo destacado
        return c
    m = len(ps); mejor = [0] + [1e18] * m; de = [0] * (m + 1)
    for j in range(1, m + 1):
        for i in range(max(0, j - 14), j):
            c = mejor[i] + coste(i, j)
            if c < mejor[j]: mejor[j], de[j] = c, i
    L, j = [], m
    while j: L.insert(0, ps[de[j]:j]); j = de[j]
    s = [dict(ini=round(l[0]['ini'], 3), fin=round(l[-1]['fin'], 3), p=[[p['d'], int(p['k'])] for p in l]) for l in L]
    for a, b in zip(s, s[1:]): a['fin'] = round(b['ini'] if b['ini'] - a['fin'] < .7 else a['fin'] + .3, 3)
    s[-1]['fin'] = round(s[-1]['fin'] + .5, 3); return s

ruido = np.random.default_rng(7)
def efecto(tipo):
    """Sonidos propios, muy suaves, hechos con una fórmula. Sin archivos de nadie."""
    if tipo == 'tecla': n = int(.045 * SR); t = np.arange(n) / SR; x = ruido.standard_normal(n) * np.exp(-t * 150) * .6 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 90); return x * .075
    if tipo == 'paso': n = int(.26 * SR); t = np.arange(n) / SR; x = np.convolve(ruido.standard_normal(n), np.ones(9) / 9, 'same') * np.sin(np.pi * t / .26) ** 2; return x * .05
    n = int(.09 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 660 * t) + .4 * np.sin(2 * np.pi * 990 * t)) * np.exp(-t * 55) * .032

G = json.load(open(guiones)); os.makedirs(salida, exist_ok=True); aprox = 0
for g in G:
    if solo and g['id'] not in solo: continue
    audio = [np.zeros(int(.1 * SR), 'float32')]; t = .1; escenas = []; todas = []; fx = []
    for n, e in enumerate(g['escenas']):
        ps = leer(e['di']); ini = 0 if n == 0 else round(t - .12, 3); cues = []; i = 0
        if n: fx.append((ini, 'paso'))
        while i < len(ps):
            j = i
            while j < len(ps) - 1 and not re.search(r'[.?!…]$', ps[j]['d']): j += 1
            a, ts, ex = frase(ps[i:j + 1]); aprox += not ex
            for p, (x, y) in zip(ps[i:j + 1], ts):
                p['ini'], p['fin'] = t + x, t + y
                for _ in range(p['c']): cues.append(round(p['ini'] - .06, 3)); fx.append((cues[-1], 'tecla' if e.get('tipo') == 'teclas' else 'toque'))
            audio.append(a.astype('float32')); t += len(a) / SR; ultimo = j == len(ps) - 1; pausa = (.3 if not ultimo else .34) if n < len(g['escenas']) - 1 or not ultimo else .95; pausa = e.get('pausa', pausa) if ultimo else pausa * .7
            audio.append(np.zeros(int(pausa * SR), 'float32')); t += int(pausa * SR) / SR; i = j + 1
        escenas.append(dict(ini=ini, cues=cues)); todas.append(subtitular(ps))
    x = np.concatenate(audio); x = x / np.abs(x).max() * .8
    for s, tipo in fx:
        y = efecto(tipo); a = int(s * SR); b = min(len(x), a + len(y)); x[a:b] += y[:b - a]
    w = wave.open(f"{salida}/{g['id']}.wav", 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
    subs = [s for l in todas for s in l]
    for q, b in zip(subs, subs[1:]): q['fin'] = min(q['fin'], b['ini'])  # un subtítulo nunca pisa al siguiente
    json.dump(dict(id=g['id'], dur=round(len(x) / SR, 3), escenas=escenas, subs=subs, texto=' '.join(p['d'] for e in g['escenas'] for p in leer(e['di']))), open(f"{salida}/{g['id']}.json", 'w'), ensure_ascii=False)
    print(g['id'], round(len(x) / SR, 1), 's', [len(e['cues']) for e in escenas])
print('frases con reparto aproximado:', aprox)
