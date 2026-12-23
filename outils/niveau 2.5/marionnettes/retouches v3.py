# Retouches du 23 décembre (v0.3 du niveau 2.5), à partir des paquets d'origine (commit REF) :
#  · de trois quarts, le gorgerin et le heaume descendent sur le plastron ; de dos, le heaume de Violetta rejoint sa collerette ;
#  · les gros ronds de mailles noires des épaules sont ramenés à une fine bande contre le plastron.
import subprocess,json,base64,cv2,numpy as np,os
R='/home/claude/cadeau-de-no-l-2026/'; REF='9725bdc'
def lire(ch): return subprocess.run(['git','show',f'{REF}:{ch}'],cwd=R,capture_output=True,check=True).stdout
def rogner(im,p,bande,droite=None):   # ne garde des mailles d'épaule qu'une bande contre le métal
    k=im.shape[1]/p['w']; im=im.copy(); y0,y1=int((600-p['y'])*k),int((780-p['y'])*k); L=im[...,:3].max(2).astype(int); A=im[...,3]; h,w=A.shape; X=np.arange(w)
    for sens in (0,1):
        if sens and droite:   # l'intérieur sombre de l'emmanchure reste : bord droit donné (x à y = 600, x à y = 780)
            for y in range(y0,min(y1,h)): xm=(droite[0]+(droite[1]-droite[0])*(y/k+p['y']-600)/180-p['x'])*k; A[y]=(A[y]*np.clip((xm-X)/(6*k)+.5,0,1)).astype('u1')
            continue
        B=[]
        for y in range(y0,min(y1,h)):
            l,a=(L[y],A[y]) if not sens else (L[y][::-1],A[y][::-1]); q=np.where(a>120)[0]
            if not len(q): B.append(np.nan); continue
            v=(l>78)&(a>120); r=np.convolve(v,np.ones(7),'valid'); t=np.where(r>=6)[0]; B.append(t[0] if len(t) else np.nan)
        B=np.array(B,float); i=np.arange(len(B)); ok=~np.isnan(B); B=np.interp(i,i[ok],B[ok]); n=31; Bp=np.pad(B,n//2,'edge'); B=np.array([np.percentile(Bp[j:j+n],60) for j in range(len(B))])
        for j,y in enumerate(range(y0,min(y1,h))):
            d=(X if not sens else w-1-X)-(B[j]-bande*k); A[y]=(A[y]*np.clip(d/(6*k)+.5,0,1)).astype('u1')
    im[...,3]=A; return im
def tailler(im,p,G,D):   # bords donnés à la main : listes (y, x) à gauche et à droite
    k=im.shape[1]/p['w']; im=im.copy(); X=np.arange(im.shape[1])/k+p['x']
    for y in range(im.shape[0]):
        Y=y/k+p['y']
        if G[0][0]<=Y<=G[-1][0]:
            g=np.interp(Y,[q[0] for q in G],[q[1] for q in G]); d=np.interp(Y,[q[0] for q in D],[q[1] for q in D]); im[y,:,3]=(im[y,:,3]*np.clip((X-g)/6+.5,0,1)*np.clip((d-X)/6+.5,0,1)).astype('u1')
    return im
def refaire(nom,dossier,dep,torses):
    f=f'marionnettes/{dossier}/paquet leger.js'; s=lire(f).decode(); i=s.index(f'["{nom}"]=')+len(nom)+5; tete=s[:i]; P=json.JSONDecoder().raw_decode(s[i:])[0]
    for v,ids in dep.items():
        for p in P['rig']['vues'][v]['parties']:
            if p['id'] in ids: dx,dy=ids[p['id']]; p['x']+=dx; p['y']+=dy; p['pivot']=[p['pivot'][0]+dx,p['pivot'][1]+dy]
    for v,b in torses.items():
        p=[q for q in P['rig']['vues'][v]['parties'] if q['id']=='torse'][0]; im=cv2.imdecode(np.frombuffer(base64.b64decode(P['images'][p['image']].split(',')[1]),'u1'),-1); im=tailler(im,p,*b['lignes']) if isinstance(b,dict) else rogner(im,p,*(b if isinstance(b,tuple) else (b,))); o=cv2.imencode('.webp',im,[cv2.IMWRITE_WEBP_QUALITY,90])[1].tobytes(); P['images'][p['image']]='data:image/webp;base64,'+base64.b64encode(o).decode(); open(R+f'marionnettes/{dossier}/'+p['image'],'wb').write(o)
    json.dump(P['rig'],open(R+f'marionnettes/{dossier}/rig.json','w'),ensure_ascii=False,indent=1); open(R+f,'w').write(tete+json.dumps(P,ensure_ascii=False)+';'); print(nom,'ok')
refaire('Chevalier','chevalier',{'3-4':{'col':(18,66),'tete':(14,60)}},{'3-4':(16,(1094,1112)),'dos':8,'face':12})
refaire('Violetta','violetta',{'3-4':{'tete':(6,24)},'dos':{'tete':(0,36)}},{'3-4':(20,(1092,1108)),'dos':8,'face':{'lignes':([(584,792),(650,758),(712,704)],[(584,1040),(650,1074),(712,1126)])}})
