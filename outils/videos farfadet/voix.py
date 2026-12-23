# Voix : nettoyage, découpe par réplique, piste des bouches (25 images par seconde)
import subprocess,json,numpy as np,soundfile as sf,os
W='/home/claude/w/'; SR=48000
F="highpass=f=70,afftdn=nr=9:nf=-48:tn=1,equalizer=f=230:t=q:w=1.1:g=-2,equalizer=f=3200:t=q:w=1.2:g=2.2,equalizer=f=9000:t=h:w=3000:g=1.5,deesser=i=0.28,acompressor=threshold=-26dB:ratio=2.6:attack=6:release=120:makeup=3"
subprocess.run(['ffmpeg','-v','error','-y','-i',W+'audio/brut.wav','-af',F,'-ar',str(SR),'-c:a','pcm_f32le',W+'audio/propre.wav'],check=True)
a,_=sf.read(W+'audio/propre.wav',dtype='float32'); A=json.load(open(W+'mfa/aligne.json'))
NOM={'01':'01 Super commencons','02':'02 Avant de plonger une petite introduction','03':'03 A vous de faire tourner la roue','04':'04 Commencons par la porte de la Lune','05':'05 Commencons par la porte du Soleil','06':'06 Voila chapitre termine','07':'07 Place a la porte du Soleil','08':'08 Place a la porte de la Lune','09':'09 Ainsi se conclut cette histoire','10':'10 Quoi vous pensiez que ca allait s arreter ici','11':'11 Il y a une troisieme porte','12':'12 La porte des souvenirs','13':'13 Et c est parti'}
def lufs(x):
    sf.write('/tmp/l.wav',np.r_[x,np.zeros(SR//2,'f4')] if len(x)>SR else np.tile(x,4),SR); o=subprocess.run(['ffmpeg','-hide_banner','-i','/tmp/l.wav','-af','ebur128=framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr
    return float([l for l in o.splitlines() if 'I:' in l][-1].split()[1])
os.makedirs(W+'voix',exist_ok=True); R=[]
# --- phonème -> bouche (6 formes : repos A E F O U)
V={**dict.fromkeys('p b m'.split(),'repos'),**dict.fromkeys('f v'.split(),'F'),**dict.fromkeys(['a','ɑ','ɑ̃','ɛ̃'],'A'),**dict.fromkeys(['ɛ','e','i','j'],'E'),**dict.fromkeys(['ɔ','ɔ̃','o','ø','œ'],'O'),**dict.fromkeys(['u','y','w','ɥ','ə','ʃ','ʒ'],'U'),**dict.fromkeys(['s','z','t','d','n','l','ɲ','ʎ'],'F'),**dict.fromkeys(['k','ɡ','ʁ'],None)}
for x in A:
    n=x['n']; d=x['mots'][0][0]-0.05; f=x['mots'][-1][1]+0.14; suiv=[y for y in A if y['d']>x['d']]
    if suiv: f=min(f,suiv[0]['mots'][0][0]-0.02)
    i0,i1=int(d*SR),int(f*SR); s=a[i0:i1].copy(); g=int(.018*SR); s[:g]*=np.linspace(0,1,g)**2; h=int(.06*SR); s[-h:]*=np.linspace(1,0,h)**1.5
    L=lufs(s); s*=10**((-16.5-L)/20); pic=np.abs(s).max(); lim=.89
    if pic>lim:   # limiteur doux
        s=np.where(np.abs(s)>.6,np.sign(s)*(.6+(lim-.6)*np.tanh((np.abs(s)-.6)/(lim-.6))),s)
    sf.write(W+f'voix/{NOM[n]}.wav',s,SR,subtype='PCM_24')
    # enveloppe (0..1) par image de 40 ms
    e=np.array([np.sqrt(np.mean(s[k*1920:(k+1)*1920]**2)+1e-12) for k in range(int(np.ceil(len(s)/1920)))]); en=np.clip(e/np.percentile(e,92),0,1.2)
    ph=[[p[0]-d,p[1]-d,p[2]] for p in x['phones']]
    # bouche par image : l'image regarde le son qui arrive 40 ms après (la bouche précède toujours un peu la voix)
    nb=len(en); B=['repos']*nb
    for k in range(nb):
        t0,t1=k*.04+.03,(k+1)*.04+.03; poids={}
        for (p0,p1,c) in ph:
            r=min(t1,p1)-max(t0,p0)
            if r<=0: continue
            v=V.get(c,'E'); w=r
            if v is None:   # k, g, r : la bouche garde la voyelle voisine
                j=[q for q in ph if V.get(q[2]) in('A','E','O','U') and abs((q[0]+q[1])/2-(p0+p1)/2)<.25]; v=V[min(j,key=lambda q:abs((q[0]+q[1])/2-(p0+p1)/2))[2]] if j else 'E'; w*=.8
            if c in('p','b','m'): w*=2.6      # lèvres fermées : toujours visibles
            if c in('f','v'): w*=1.7
            if v in('A','O','E') : w*=1.15
            if c in('s','z','t','d','n','l'): w*=.75
            poids[v]=poids.get(v,0)+w
        if poids: B[k]=max(poids,key=poids.get)
        if B[k]=='A' and en[k]<.34: B[k]='E'        # voyelle faible : bouche moins ouverte
        if B[k]=='E' and en[k]>.95 : B[k]='A' if any(c in('ɛ','a') for (p0,p1,c) in ph if p0<t1 and p1>t0) else 'E'
    # pas de clignotement : une forme isolée d'une image (hors lèvres fermées et F) reprend sa voisine
    for k in range(1,nb-1):
        if B[k]!=B[k-1] and B[k]!=B[k+1] and B[k] not in('repos','F'): 
            if en[k]<.8: B[k]=B[k+1] if B[k+1] not in('repos',) else B[k-1]
    # tenir une fermeture de lèvres au milieu d'un mot 1 image, jamais 3
    dur=len(s)/SR; R.append(dict(n=n,nom=NOM[n],fichier=NOM[n]+'.wav',source=[round(d,3),round(f,3)],duree=round(dur,3),bouche=B,niveau=[round(float(v),2) for v in en],mots=[[round(m[0]-d,3),round(m[1]-d,3),m[2]] for m in x['mots']],phones=[[round(p[0],3),round(p[1],3),p[2]] for p in ph]))
    print(n,round(dur,2),'LUFS',L,'pic',round(float(np.abs(s).max()),2),''.join({'repos':'.'}.get(b,b) for b in B))
json.dump(R,open(W+'voix/labial.json','w'),ensure_ascii=False)
