"""Alineación forzada: a qué milésima empieza cada palabra del guion en el audio nuevo. Uso: alinea.py k n"""
import sys,json,re,subprocess,unicodedata,torch,torchaudio,numpy as np
from transformers import Wav2Vec2ForCTC,Wav2Vec2Processor
torch.set_num_threads(2); import os; S=os.environ.get('AUDIOS', os.path.dirname(os.path.abspath(__file__)) + '/../../../ORIGINALES/AUDIOS_VOZ_1') + '/'; audio=lambda i: next(S+i+e for e in ('.wav','.flac','.mp3') if os.path.exists(S+i+e)); k,n=int(sys.argv[1]),int(sys.argv[2])
M='jonatasgrosman/wav2vec2-large-xlsr-53-spanish'; P=Wav2Vec2Processor.from_pretrained(M); W=Wav2Vec2ForCTC.from_pretrained(M).eval(); voc=P.tokenizer.get_vocab(); bl=P.tokenizer.pad_token_id
G=json.load(open('guion.json'))
nuevo=lambda i: any(os.path.exists(S+i+e) and not (os.path.exists(S+i+'.tiempos.json') and os.path.getmtime(S+i+'.tiempos.json')>os.path.getmtime(S+i+e)) for e in ('.wav','.flac','.mp3'))
for i in [i for i in sorted(G) if nuevo(i)][k::n]:
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',audio(i),'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32); 
    with torch.inference_mode(): em=torch.log_softmax(W(P(x,sampling_rate=16000,return_tensors='pt').input_values).logits,-1)
    toks,wi=[],[]; pal=G[i]['pal']
    for j,p in enumerate(pal):
        for c in p['f'].replace(' ',''):
            if c in voc: toks.append(voc[c]); wi.append(j)
            elif c.lower() in voc: toks.append(voc[c.lower()]); wi.append(j)
            else: print('sin letra',repr(c),p)
        if '|' in voc: toks.append(voc['|']); wi.append(-1)
    al,sc=torchaudio.functional.forced_align(em,torch.tensor([toks]),blank=bl); sp=torchaudio.functional.merge_tokens(al[0],sc[0].exp(),blank=bl); r=len(x)/16000/em.shape[1]
    assert len(sp)==len(toks),(i,len(sp),len(toks)); out=[]
    for j,p in enumerate(pal):
        q=[s for s,w in zip(sp,wi) if w==j]; out.append(dict(p,ini=round(q[0].start*r,3),fin=round(q[-1].end*r,3),sc=round(float(np.mean([s.score for s in q])),2)))
    json.dump(dict(dur=len(x)/16000,pal=out),open(S+i+'.tiempos.json','w'),ensure_ascii=False); print(i,len(out),'peor',sorted((o['sc'],o['w']) for o in out)[:4],flush=True)
