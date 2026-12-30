"""Revisa los MP4 terminados, no los de trabajo. Uso: python revisar.py carpeta_videos hilos salida.jsonl PCA-001 ...
Mira: formato, tamaño, duración, primer fotograma, negros, silencios, volumen, y que la voz y los subtítulos digan lo mismo a la vez."""
import sys, json, re, subprocess, os, unicodedata, difflib, hashlib
import numpy as np
from faster_whisper import WhisperModel
D, hilos, salida, *ids = sys.argv[1:]; W = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=int(hilos))
sh = lambda *a: subprocess.run(a, capture_output=True); norm = lambda s: re.sub(r'[^a-z0-9ñ ]', ' ', unicodedata.normalize('NFD', s.lower().replace('ñ', '\0')).encode('ascii', 'ignore').decode().replace('\0', 'ñ')).split()
seg = lambda t: sum(float(x) * m for x, m in zip(t.replace(',', '.').split(':'), (3600, 60, 1)))
with open(salida, 'w') as out:
    for i in ids:
        f = f'{D}/{i}/Final.mp4'; fallos = []; p = json.loads(sh('ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', f).stdout); v = next(s for s in p['streams'] if s['codec_type'] == 'video'); a = next(s for s in p['streams'] if s['codec_type'] == 'audio'); dur = float(p['format']['duration'])
        if (v['codec_name'], v['width'], v['height'], v['r_frame_rate'], v['pix_fmt'], a['codec_name']) != ('h264', 1080, 1920, '30/1', 'yuv420p', 'aac'): fallos.append('formato')
        if not 20 <= dur <= 45: fallos.append(f'duración {dur}')
        if abs(float(v['duration']) - float(a['duration'])) > .2: fallos.append('imagen y sonido no duran lo mismo')
        e = sh('ffmpeg', '-hide_banner', '-v', 'info', '-xerror', '-i', f, '-vf', 'blackdetect=d=0.1:pix_th=0.06,freezedetect=n=0.0003:d=3', '-af', 'silencedetect=n=-45dB:d=1.2,ebur128=peak=true', '-f', 'null', '-'); t = e.stderr.decode()
        if e.returncode: fallos.append('no se decodifica entero')
        if 'black_start' in t: fallos.append('negro')
        cong = [float(x) for x in re.findall(r'freeze_duration: ([\d.]+)', t)]
        if cong: fallos.append(f'imagen quieta {cong}')
        sil = [x for x in re.findall(r'silence_end: ([\d.]+)', t) if float(x) < dur - .3]
        if sil: fallos.append(f'silencio largo hasta {sil}')
        lufs = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', t)[-1]); pico = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', t)[-1])
        if not -17 <= lufs <= -12.5: fallos.append(f'volumen {lufs}')
        if pico > -.8: fallos.append(f'pico {pico}')
        im = np.frombuffer(sh('ffmpeg', '-v', 'error', '-i', f, '-frames:v', '1', '-vf', 'scale=108:192', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-').stdout, np.uint8)
        if im.std() < 18: fallos.append('primer fotograma vacío')
        x = np.frombuffer(sh('ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-').stdout, np.float32); s, _ = W.transcribe(x, language='es', beam_size=1, word_timestamps=True, condition_on_previous_text=False)
        oidas = [(n, w.start) for q in s for w in q.words for n in norm(w.word)]
        srt = [b.split('\n', 2) for b in open(f'{D}/{i}/Subtitles.srt', encoding='utf8').read().strip().split('\n\n')]; subs = [(seg(b[1].split(' --> ')[0]), seg(b[1].split(' --> ')[1]), b[2]) for b in srt]; esc = [(n, k == 0 and s0) for s0, _, tx in subs for k, n in enumerate(norm(tx))]
        m = difflib.SequenceMatcher(None, [q[0] for q in esc], [q[0] for q in oidas], autojunk=False); ac = 2 * sum(q.size for q in m.get_matching_blocks()) / (len(esc) + len(oidas)); des = [oidas[q.b + k][1] - esc[q.a + k][1] for q in m.get_matching_blocks() for k in range(q.size) if esc[q.a + k][1] is not False]
        med = float(np.median(np.abs(des))) if des else 9
        if ac < .8: fallos.append(f'voz poco clara ({ac:.2f})')
        if med > .25 or len(des) < 4: fallos.append(f'subtítulos desfasados {med:.2f} s')
        if any(b[0] < q[1] - .001 for q, b in zip(subs, subs[1:])): fallos.append('subtítulos que se pisan')
        rap = max(len(tx) / max(.01, f1 - f0) for f0, f1, tx in subs)
        meta = json.load(open(f'{D}/{i}/Metadata.json'))
        if hashlib.sha256(open(f, 'rb').read()).hexdigest() != meta['sha256']: fallos.append('huella distinta')
        for n in ('Script.md', 'Voiceover.flac', 'Subtitles.srt', 'Final.mp4', 'Cover.png', 'Description.md', 'Hashtags.txt', 'Sources.md', 'Metadata.json', 'Transcript.txt'):
            if not os.path.getsize(f'{D}/{i}/{n}'): fallos.append('falta ' + n)
        r = dict(id=i, segundos=round(dur, 2), mb=round(os.path.getsize(f) / 1e6, 1), lufs=lufs, pico=pico, voz_reconocida=round(ac, 3), desfase_mediano=round(med, 2), desfase_max=round(max(map(abs, des)), 2) if des else None, letras_por_segundo_max=round(rap, 1), fallos=fallos); out.write(json.dumps(r, ensure_ascii=False) + '\n'); out.flush()
