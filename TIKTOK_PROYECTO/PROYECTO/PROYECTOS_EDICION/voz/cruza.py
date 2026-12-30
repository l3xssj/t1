import json,re,unicodedata,difflib,glob
import os; S=os.environ.get('AUDIOS', os.path.dirname(os.path.abspath(__file__)) + '/../../../ORIGINALES/AUDIOS_VOZ_1') + '/'; n=lambda s:re.sub(r'[^a-z0-9ñ]','',unicodedata.normalize('NFD',s.lower().replace('ñ','\0')).encode('ascii','ignore').decode().replace('\0','ñ'))
T=[]
for f in sorted(glob.glob(S+'*.tiempos.json')):
    i=f.split('/')[-1][:7]; a=json.load(open(f))['pal']; b=json.load(open(f.replace('tiempos','oido'))); A=[n(p['w']) for p in a]; B=[n(x[0]) for x in b]; d=[]
    for x,y,c in difflib.SequenceMatcher(None,A,B,autojunk=False).get_matching_blocks():
        for k in range(c): d.append((round(a[x+k]['ini']-b[y+k][1],2),a[x+k]['w'],a[x+k]['ini']))
    T+=[abs(q[0]) for q in d]; m=[q for q in d if abs(q[0])>.35]; (m and print(i,m[:8]))
T.sort(); print('palabras',len(T),'mediana',T[len(T)//2],'p95',T[int(len(T)*.95)])
for i in ('PCA-030',): print([(p['w'],p['ini'],p['fin'],p['sc']) for p in json.load(open(S+i+'.tiempos.json'))['pal'][-9:]], json.load(open(S+i+'.oido.json'))[-9:])
