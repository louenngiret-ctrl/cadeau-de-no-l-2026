"""Bande son des films du farfadet et sons des jeux 1.5 et 4.2 : voix de Louenn, musique du bouton Lancer (prise dans la vidéo 1.1), bruitages existants.
python3 son.py        -> /home/claude/w/son/<film>/ (mix, voix, musique, bruitages) + assets/Théâtre du farfadet/sons/"""
import numpy as np,soundfile as sf,subprocess,os,json,math
from scipy.signal import butter,sosfiltfilt,fftconvolve
W='/home/claude/w/'; D='/home/claude/cadeau-de-no-l-2026/'; SR=48000; OUT=W+'son/'; JEU=D+'assets/Théâtre du farfadet/sons/'; os.makedirs(OUT,exist_ok=True); os.makedirs(JEU,exist_ok=True)
T=W+'src/tom/OGG Files/SFX/'; S=W+'src/s35/'; F=W+'src/film24/film 2.4 v0.2/sons/'; A=W+'src/fant/ogg/accents/'
def lire(p): r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout; return np.frombuffer(r,np.float32).reshape(-1,2).copy()
def filt(x,lp=None,hp=None):
    if lp: x=sosfiltfilt(butter(2,lp,'low',fs=SR,output='sos'),x,axis=0)
    if hp: x=sosfiltfilt(butter(2,hp,'high',fs=SR,output='sos'),x,axis=0)
    return x.astype(np.float32)
def vit(x,r): n=int(len(x)/r); t=np.arange(n)*r; i=np.minimum(t.astype(int),len(x)-2); u=(t-i)[:,None].astype('f4'); return x[i]*(1-u)+x[i+1]*u
CA={}
def b(p,rate=1,lp=None,hp=None,dur=None,deb=0,fi=0.002,fo=0.06,trim=True):
    k=(p,rate,lp,hp,dur,deb,fi,fo,trim)
    if k in CA: return CA[k]
    x=lire(p); 
    if trim: e=np.abs(x).max(1); q=np.where(e>e.max()*.03)[0]; x=x[max(0,q[0]-60):q[-1]+2400]
    if deb: x=x[int(deb*SR):]
    if rate!=1: x=vit(x,rate)
    x=filt(x,lp,hp)
    if dur: x=x[:int(dur*SR)]
    n=min(len(x)//2,int(fi*SR)); m=min(len(x)//2,int(fo*SR)); x=x.copy(); x[:n]*=np.linspace(0,1,n)[:,None]; x[len(x)-m:]*=np.linspace(1,0,m)[:,None]**1.4
    x/=max(1e-6,np.abs(x).max()); CA[k]=x; return x
def melange(*L):   # [(son, dB, retard)]
    n=max(int(r*SR)+len(x) for x,g,r in L); o=np.zeros((n,2),'f4')
    for x,g,r in L: i=int(r*SR); o[i:i+len(x)]+=x*10**(g/20)
    return o/max(1e-6,np.abs(o).max())
# ------------------------------------------------------------ bruitages
pas=[b(T+f'Footsteps/Wood/Wood Walk {i}.ogg') for i in range(1,6)]; cours=[b(T+f'Footsteps/Wood/Wood Run {i}.ogg') for i in range(1,6)]; saut=b(T+'Footsteps/Wood/Wood Jump.ogg'); ret=b(T+'Footsteps/Wood/Wood Land.ogg')
chop=[b(T+f'Chopping and Mining/chop {i}.ogg',dur=.5) for i in range(1,5)]; grince=[b(S+f'Bois et meubles/bois grince {i}.mp3') for i in range(1,4)]
tissu=[b(F+f'cloth{i}.ogg') for i in range(1,5)]; secoue=b(F+'3maze_-__The_Closet-shake_clothing_001.ogg'); veste=b(F+'3maze_-__The_Closet-person_removing_jacket_001.ogg')
fouet=b(F+'SoundBits_-__Just_Whoosh_3___Whoosh_Essentials-Swoosh_Rope_Whip_075.ogg'); perche=b(F+'SoundBits_-__Just_Whoosh_3___Whoosh_Essentials-Whoosh_Rod_Pole_022.ogg'); craft=b(F+'3maze_-__Cinematic_Swoosh-craft_med_C_001.ogg'); glow=b(F+'3maze_-__Cinematic_Swoosh-glow_med_L_to_R_002.ogg')
trans=b(F+'SoundBits_-__Cinematic_Hits_&_Transitions_2-CHT2_Cinematic_Transition_019.ogg'); hit=b(F+'SoundBits_-__Cinematic_Hits_&_Transitions_2-CHT2_Cinematic_Hit_214.ogg'); tamb=b(F+'Bottle_Rocket_Fx_-_Impact_Collection-Impact_Drum_Hit_03.ogg'); swell=b(F+'Bottle_Rocket_Fx_-_Impact_Collection-Swell_Metallic_Ring_02.ogg')
inter=b(F+'3maze_-__Buttons_and_Switches-light_switch_019.ogg'); miaou=b(F+'sound_garage-cat-meow-8-fx-306184.mp3')
liv=lambda n:b(S+f'Livres et papier/livre {n}.mp3'); cl_=[b(S+f'Carillons et verres/clochettes {i}.mp3',fo=.5) for i in range(1,6)]; seule=[b(S+f'Carillons et verres/clochette seule {i}.mp3',fo=.5,dur=2.2) for i in range(1,7)]
car={n:b(S+f'Carillons et verres/carillon {n}.mp3',fo=.8,dur=3.2) for n in('monte','descend','vif','lent')}
grel=[b(A+f'winter_market/winter_market_sleigh_bells_0{i}.ogg',dur=.7,fo=.35) for i in range(1,5)]
serr=b(S+'Portes et mecanismes/serrure.mp3'); decl=b(S+'Portes et mecanismes/declic.mp3'); loq=b(S+'Portes et mecanismes/loquet.mp3'); tir=b(S+'Portes et mecanismes/tiroir ouvre.mp3'); po1=b(S+'Portes et mecanismes/porte ouvre 1.mp3'); gpo=b(S+'Portes et mecanismes/grande porte ouvre.mp3'); herse=b(T+'Doors Gates and Chests/Portcullis Gate.ogg'); roche=[b(S+f'Magie et combat/racines surgissent {i}.mp3') for i in(1,2)]; proj=[b(S+f'Magie et combat/livres projetes {i}.mp3') for i in(1,2)]; encre=[b(S+f'Magie et combat/encre jaillit {i}.mp3',rate=.72,lp=1500) for i in(1,2)]
print({n:round(len(x)/SR,2) for n,x in dict(secoue=secoue,veste=veste,fouet=fouet,perche=perche,craft=craft,glow=glow,trans=trans,hit=hit,tamb=tamb,swell=swell,inter=inter,miaou=miaou,serr=serr,po1=po1,gpo=gpo,herse=herse,roche1=roche[0],roche2=roche[1],grel=grel[0],grince1=grince[0],grince2=grince[1],grince3=grince[2],tir=tir,encre=encre[0]).items()})
tic=melange((b(S+'Portes et mecanismes/declic.mp3',rate=1.25,hp=500,dur=.09,fo=.05),0,0),(b(T+'Chopping and Mining/chop 2.ogg',rate=1.9,dur=.07,fo=.05),-5,0))
rideau=lambda d:melange((b(F+'3maze_-__The_Closet-shake_clothing_001.ogg',rate=.62,lp=2600,dur=d,fi=.12,fo=.5),0,0),(b(F+'3maze_-__The_Closet-person_removing_jacket_001.ogg',rate=.7,lp=2200,dur=d,fi=.2,fo=.5),-3,.12),(b(F+'cloth3.ogg',rate=.6,lp=2400),-6,d*.55),(b(F+'cloth1.ogg',rate=.55,lp=2400),-6,d*.25))
porte_o=melange((po1,0,0),(gpo[:int(2.4*SR)],-3,.12),(grince[1],-7,.35)); grande=melange((gpo,0,0),(grince[2],-4,.3),(b(T+'Doors Gates and Chests/Gate Open.ogg',rate=.8),-3,.15),(b(S+'Magie et combat/racines surgissent 2.mp3',rate=.7,lp=500),-9,.1))
souffle=b(F+'SoundBits_-__Cinematic_Hits_&_Transitions_2-CHT2_Cinematic_Transition_019.ogg',lp=5000)
e_sol=melange((car['monte'],-3,0),(cl_[1],-7,.25),(swell,-9,.1),(craft,-5,1.15)); e_lune=melange((car['descend'],-3,0),(cl_[3],-8,.3),(swell,-8,.1),(glow,-5,1.1)); e_souv=melange((car['vif'],-4,0),(car['monte'],-6,.5),(cl_[4],-7,.2),(swell,-5,.05),(craft,-5,1.2),(hit,-8,0))
arret=melange((chop[0],-3,0),(cl_[1],0,.02),(seule[2],-5,.05))
# ------------------------------------------------------------ musique du bouton Lancer (vidéo 1.1, après l'image), 115 temps par minute exactement
TEMPS=60/115; m=lire(W+'orig/1.1.mp4')[int(43.95*SR):int(109.2*SR)]; P0=.408; BOUCLE=(P0,P0+64*TEMPS)
def lufs(x): sf.write('/tmp/l.wav',x,SR); o=subprocess.run(['ffmpeg','-hide_banner','-i','/tmp/l.wav','-af','ebur128=framelog=quiet:peak=true','-f','null','-'],capture_output=True,text=True).stderr.splitlines(); return float([l for l in o if 'I:' in l][-1].split()[1]),float([l for l in o if 'Peak:' in l][-1].split()[1])
m*=10**((-20-lufs(m)[0])/20); print('musique',lufs(m))
n=int(.05*SR); fin=int(BOUCLE[1]*SR); deb=int(BOUCLE[0]*SR); m[fin-n:fin]=m[fin-n:fin]*np.cos(np.linspace(0,np.pi/2,n))[:,None]+m[deb-n:deb]*np.sin(np.linspace(0,np.pi/2,n))[:,None]     # raccord de la boucle
theme=m[:fin]
def musique(pos,dur):  # la musique à partir de la position pos, en boucle
    t=np.arange(int(dur*SR))+int(pos*SR); L=fin-deb; t=np.where(t>=fin,deb+(t-deb)%L,t); return theme[t]
# ------------------------------------------------------------ mixage d'un film
LAB={x['n']:x for x in json.load(open(W+'voix/labial.json'))}
RNG=np.random.default_rng(4); ir=RNG.standard_normal((int(.9*SR),2)).astype('f4')*np.exp(-np.arange(int(.9*SR))/SR*6.5)[:,None]; ir=filt(ir,4200,250); ir[:int(.012*SR)]=0; ir/=np.sqrt((ir**2).sum(0))   # salle de théâtre (réverbération légère)
def salle(x): return np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in(0,1)],1).astype('f4')
def courbe(K,n): t=np.arange(n)/SR; return np.interp(t,[k[0] for k in K],[10**(k[1]/20) if k[1]>-80 else 0 for k in K]).astype('f4')[:,None]
def film(nom,duree,voix,sons,mus,posmus,lpmus=None):
    N=int(round(duree*SR)); V=np.zeros((N,2),'f4'); B=np.zeros((N,2),'f4')
    for t,k in voix: x=lire(W+'voix/'+LAB[k]['fichier']); i=int(t*SR); V[i:i+len(x)]+=x[:max(0,N-i)]*10**(-1.2/20)
    for c in sons:
        t,x,g=c[:3]; p=c[3] if len(c)>3 else 0; i=int(t*SR); 
        if i<0: x=x[-i:]; i=0
        x=x[:max(0,N-i)]*10**(g/20); B[i:i+len(x)]+=x*np.array([math.cos((p+1)*math.pi/4),math.sin((p+1)*math.pi/4)],'f4')*1.2
    env=np.convolve(np.abs(V).max(1),np.ones(int(.05*SR))/int(.05*SR),'same'); act=(env>.012).astype('f4'); k=int(.18*SR); act=np.convolve(act,np.ones(k)/k,'same')[:,None].astype('f4'); act=np.clip(act*1.6,0,1)
    M=musique(posmus,duree)*courbe(mus,N)*10**(-4.2*act/20) if mus else np.zeros((N,2),'f4')
    if lpmus:
        s_=filt(M,520); u=np.interp(np.arange(N)/SR,[lpmus[0],lpmus[1]],[0,1])[:,None].astype('f4'); M=M*(1-u)+s_*u
    B=(B+salle(B)*.20)*10**(-2.5*act/20); Vm=V+salle(V)*.055
    X=Vm+B+M; pic=np.abs(X).max(); lim=.90
    if pic>.7: X=np.where(np.abs(X)>.7,np.sign(X)*(.7+(lim-.7)*np.tanh((np.abs(X)-.7)/(lim-.7))),X)
    d=OUT+nom+'/'; os.makedirs(d,exist_ok=True)
    for q,x in(('mix',X),('voix',Vm),('bruitages',B),('musique',M)): sf.write(d+q+'.wav',np.clip(x,-1,1),SR,subtype='PCM_24')
    print(f'{nom:18s} {duree:5.2f}s mix {lufs(X)} | voix {lufs(Vm)[0]} musique {lufs(M)[0] if mus else None} bruitages {lufs(B)[0]}')
trot=lambda a,b_,f,g,p=0,q=cours: [(a+(i+.5)/f,q[(i*3+1)%5],g+(i%2)*1.2,p) for i in range(int((b_-a)*f))]
F_={}
def f14A():
    V1,V2=.12,2.27; TIR1=V2+.06; TIR2=V2+.6; FE=TIR2+.1; FF=FE+1.26; ZO=V2+4.72
    return ('1.4 A',9.4,[(V1,'01'),(V2,'02')],[(.12,saut,-17,-.4),(.14,grel[0],-21,-.4),(.52,ret,-17,-.35),(.44,fouet,-15,.4),(.86,grince[0],-22,.4),*trot(.56,1.02,5,-20,-.15),(.82,tissu[1],-20,-.1),(1.0,tissu[2],-22,-.1),*trot(1.44,2.08,5.6,-18,.15),(2.10,tissu[0],-15,.35),(TIR1+.05,grince[0],-13,.4),(TIR2-.2,saut,-15,.35),(TIR2-.02,grince[1],-8,.4),(TIR2+.02,b(T+'Doors Gates and Chests/Portcullis Gate.ogg',rate=1.25,dur=.8,fo=.4),-17,.45),(TIR2+.18,ret,-14,.35),(TIR2+.02,grel[1],-20,.35),
        (FE-.05,rideau(1.5),-7),(FF-.06,b(T+'Footsteps/Wood/Wood Land.ogg',rate=.6,lp=600),-9),(FF-.35,inter,-15),*trot(V2+1.12,V2+2.4,4.6,-20,.1,pas),(V2+.35,craft,-22),(V2+3.0,tissu[3],-14),(V2+3.12,liv('pose 1'),-9),(V2+3.22,cl_[0],-23),(V2+4.2,liv('ouvre'),-6),(V2+4.44,liv('page 1'),-10,-.1),(V2+4.34,car['monte'],-22),(ZO+.05,encre[0],-13),(ZO+.32,encre[1],-13),(ZO+1.42-2.25,trans,-12)],[(0,-60),(.02,-5.5),(ZO,-4),(ZO+1.5,-20),(9.2,-90)],P0,(ZO,ZO+1.3))
def f14B():
    V3=.62; OUV=V3+2.98; CLAP=V3+.88; JET=V3+2.02
    return ('1.4 B',7.8,[(V3,'03')],[(-.95,b(F+'3maze_-__Cinematic_Swoosh-glow_med_L_to_R_002.ogg',lp=6000),-13),(.2,encre[1],-20),(CLAP-.02,liv('claque'),-3),(CLAP,b(T+'Footsteps/Wood/Wood Land.ogg',rate=.75,lp=900),-13),(CLAP+.02,grel[2],-24),(V3+1.12,liv('pose 2'),-17),(V3+1.36,liv('pose 2'),-18),(V3+1.55,liv('pose 2'),-19),(JET-.06,perche,-11,.2),(JET+.9,liv('pose 3'),-10,.35),(JET+.93,ret,-15,.35),(JET+1.12,miaou,-19,.4),(OUV-.05,rideau(2.4),-8),(OUV+.25,inter,-15),*trot(OUV,OUV+1.9,4.6,-20,.2,pas),(OUV+1.18,cl_[1],-19),(V3+4.35,seule[1],-20,-.5),(V3+4.86,seule[3],-20,.5)],[(0,-90),(.4,-18),(1.1,-8),(OUV-.05,-6.5),(OUV+.1,-4),(7.8,-4)],BOUCLE[1]-OUV)
def passage(c):
    s=c=='soleil'; V6,V7,TAPE=.36,2.08,1.62; OUV=V7+2.0; co=1 if s else -1; sg=-co; a0=78 if s else -78; a1=(-84 if s else 84)+(-720 if s else 720); L=[]; pr=a0; der=-1
    for i in range(int(TAPE*200),int((TAPE+1.5)*200)):
        t=i/200; a_=a0+(a1-a0)*(1-(1-(t-TAPE)/1.5)**2.7)
        if math.floor(a_/15)!=math.floor(pr/15) and t-der>.045: L.append((t,tic,-15-3*(t-TAPE)/1.5)); der=t
        pr=a_
    return ('Vers le Soleil' if s else 'Vers la Lune',7.2,[(V6,'06'),(V7,'07' if s else '08')],[(.16,tissu[1],-21),(.36,b(S+'Livres et papier/livre pose 2.mp3',rate=1.7,hp=400),-15),(.56,b(S+'Livres et papier/livre pose 2.mp3',rate=1.8,hp=400),-16),(.76,b(S+'Livres et papier/livre pose 2.mp3',rate=1.7,hp=400),-17),*trot(V6+.46,TAPE-.12,5.4,-18,.2*co),(TAPE-.1,perche,-16,.3*co),(TAPE,chop[0],-8,.25*co),(TAPE+.02,grel[1],-23,.3*co),*L,(TAPE+1.5,arret,-14,.15*sg),(V7+.98,inter,-10,.5*sg),(OUV-.14,serr,-10,.5*sg),(OUV,porte_o,-8,.45*sg),(OUV+.08,e_sol if s else e_lune,-12,.2*sg),(OUV-.05,trans,-16)],[(0,-90),(.3,-6),(V7,-5),(OUV+.4,-5),(OUV+2.3,-90)],P0+16*TEMPS)
def f41():
    V9,V10,V11,V12,POP=.45,3.86,6.06,8.76,3.56; PO,LU,GR,AR,TR,MO,PS=V11+.56,V11+.68,V11+1.42,V11+1.62,V11+1.86,V11+1.96,V12+.34
    roule=[(AR+.42+.0+sum(.26*.84**j for j in range(i)),b(T+f'Chopping and Mining/chop {i%4+1}.ogg',rate=.75,lp=1800),-15+i*.2,-.15-.1*i) for i in range(8)]
    return ('4.1',13.2,[(V9,'09'),(V10,'10'),(V11,'11'),(V12,'12')],[(V9+1.8,car['lent'],-21),(3.08,grel[0],-20,.1),(POP-1.0,craft,-17),(POP+.02,seule[4],-18),(POP+.2,chop[2],-20,-.3),(POP+.26,chop[1],-21,.3),(V10+.98,grel[2],-27),(PO-.05,perche,-9),(PO+.02,chop[0],-10),(PO+.55,chop[1],-9,-.5),(PO+.72,chop[3],-12,-.6),(PO+.66,b(T+'Chopping and Mining/chop 3.ogg',rate=1.3),-11,.05),(PO+.62,chop[2],-9,.5),(PO+.8,chop[0],-13,.6),(LU-.02,inter,-6),(LU,cl_[2],-26),*trot(LU+.05,GR,5.4,-18,.2),(GR-.05,grince[1],-10,.1),(AR-.03,loq,-7),(AR-.01,chop[0],-7,.1),(AR+.27,b(T+'Footsteps/Wood/Wood Land.ogg',rate=.8),-4),(AR+.3,b(T+'Chopping and Mining/chop 1.ogg',rate=.7),-9),*roule,(AR+.4,b(S+'Magie et combat/racines surgissent 1.mp3',rate=.7,lp=420,dur=1.5,fo=.7),-13,-.4),
        (AR+1.75,b(T+'Footsteps/Wood/Wood Land.ogg',rate=.9),-13,-.95),(AR+1.8,proj[0],-17,-.95),(AR+1.9,cl_[3],-24,-.95),(TR-.02,tir,-10),(MO-.05,b(T+'Doors Gates and Chests/Portcullis Gate.ogg',rate=.85,dur=1.3,fo=.25),-7),(MO,b(S+'Magie et combat/racines surgissent 2.mp3',rate=.8,lp=1800,dur=1.4,fo=.4),-9),(PS-.12,tamb,-7),(PS-.02,b(T+'Footsteps/Wood/Wood Land.ogg',rate=.55),-6),(PS-1.85,hit,-17),(PS+.08,car['vif'],-19),(V12+.54,seule[0],-24,.2)],[(0,-90),(.2,-10),(V9+1.6,-11),(3.3,-90),(PO+.08,-90),(LU,-4),(13.2,-4)],BOUCLE[1]-0+0 if False else (P0-LU if P0>LU else BOUCLE[1]-LU))
if __name__=='__main__':
    for x in (f14A(),f14B(),passage('soleil'),passage('lune'),f41()): film(*x)
    # ---- sons des jeux
    def mp3(n,x,lu=None,q='128k'):
        if lu is not None: x=x*10**((lu-lufs(np.tile(x,(max(1,int(3*SR/len(x))),1)))[0])/20)
        x=x/max(1,np.abs(x).max()/.95); sf.write('/tmp/m.wav',x,SR); subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/m.wav','-c:a','libmp3lame','-b:a',q,JEU+n+'.mp3'],check=True)
    E=dict(tic=tic,projecteur=inter,serrure=serr,saut=saut,retombe=ret,grelots=grel[1],survol=seule[3][:SR]); E['lance roue']=melange((perche,-2,0),(chop[0],0,.05)); E['arret roue']=arret; E['porte ouvre']=porte_o; E['grande porte']=grande; E['entree soleil']=melange((e_sol,0,0),(trans,-7,.0)); E['entree lune']=melange((e_lune,0,0),(trans,-7,.0)); E['entree souvenirs']=melange((e_souv,0,0),(trans,-6,.0)); E['pas 1']=pas[0]; E['pas 2']=pas[1]
    for n_,x in E.items(): mp3(n_,x*.5)
    for k in('04','05','13'): mp3('voix '+k,lire(W+'voix/'+LAB[k]['fichier'])*10**(-1.2/20),q='192k')
    mp3('theme du theatre',theme,q='192k')
    # position de la musique à la fin des vidéos : les jeux la reprennent là
    boucle=lambda p: p if p<BOUCLE[1] else BOUCLE[0]+(p-BOUCLE[0])%(BOUCLE[1]-BOUCLE[0])
    f15=boucle(BOUCLE[1]-(.62+2.98)+7.8); f42=boucle(f41()[5]+13.2)
    g=10**(-4/20)
    for d,p in(('1.5 La roue et les deux portes',f15),('4.2 La troisième porte',f42)): open(D+f'niveaux/{d}/reglages son.js','w').write(f"/* Rempli par outils/videos farfadet/son.py : la musique reprend là où la vidéo s'arrête */\nObject.assign(CONTENU.musique, {{ debut: {p:.4f}, boucle: [{BOUCLE[0]:.4f}, {BOUCLE[1]:.4f}], vol: {g:.3f} }});\n")
    print('1.5 reprend à',round(f15,3),'4.2 à',round(f42,3),'boucle',BOUCLE)
