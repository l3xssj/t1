import json,glob,subprocess,numpy as np
from scipy.signal import welch
import os; S=os.environ.get('AUDIOS', os.path.dirname(os.path.abspath(__file__)) + '/../../../ORIGINALES/AUDIOS_VOZ_1') + '/'; gap={'coma':[],'frase':[],'escena':[],'nada':[]}
for f in sorted(glob.glob(S+'PCA-*.wav')+glob.glob(S+'PCA-*.flac')+glob.glob(S+'PCA-*.mp3')):
    i=os.path.basename(f)[:7]; x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32); P=json.load(open(S+i+'.tiempos.json'))['pal']
    F=[]
    for t in np.arange(.2,len(x)/16000-.1,.05):
        s=x[int(t*16000):int(t*16000)+800]; 
        if s.std()<.02: continue
        s=s-s.mean(); a=np.correlate(s,s,'full')[799:]; k=np.argmax(a[40:230])+40
        if a[k]>.5*a[0]: F.append(16000/k)
    w,p=welch(x,16000,nperseg=1024); c=(w*p).sum()/p.sum(); e=np.sqrt(np.convolve(x**2,np.ones(320)/320,'same')); q=20*np.log10(np.percentile(e,3)+1e-9); hf=10*np.log10(p[w>5000].sum()/p.sum())
    for a,b in zip(P,P[1:]):
        g=b['ini']-a['fin']; gap['escena' if a['e']!=b['e'] else 'frase' if a['w'][-1] in '.?!…:' else 'coma' if a['w'][-1]==',' else 'nada'].append(g)
    print(i,'tono %.0f Hz'%np.median(F),'centro %.0f'%c,'fondo %.0f dB'%q,'agudos %.0f'%hf,'ini %.2f'%P[0]['ini'],'cola %.2f'%(len(x)/16000-P[-1]['fin']))
for k,v in gap.items(): print(k,len(v),np.round(np.percentile(v,[10,50,90,100]),2))
