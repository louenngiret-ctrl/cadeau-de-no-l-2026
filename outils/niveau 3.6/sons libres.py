"""Sons de la v0.2 : musiques et ambiances découpées et mises au même niveau, bruitages montés à partir d'enregistrements CC0 (jamais de synthèse).
   python3 -I "sons libres.py" <SoundSafari/CC0-1.0-Music> <musiques> <opengameart sfx-*> <VCSL>   puis bruitages.js est complété."""
import sys,os,subprocess,base64,re,numpy as np
SAF,MUS,SFX,VC=[os.path.abspath(a) for a in sys.argv[1:5]]; quoi=sys.argv[5] if len(sys.argv)>5 else 'tout'
NIV=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','niveaux','3.6 Le refuge de la déesse')); S=NIV+'/sons/'; F=44100
def lire(f,ss=0,t=None):
    c=['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(t)] if t else [])+['-i',f,'-ac','2','-ar',str(F),'-f','f32le','-']; return np.frombuffer(subprocess.run(c,capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
def lufs(f): return float([q for q in subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr.split('\n') if ' I:' in q][-1].split()[1])
def ecrire(x,f,br,ac=2):
    p=subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(F),'-ac','2','-i','-','-ac',str(ac),'-c:a','libmp3lame','-b:a',br,'-ar',str(F),f],input=x.astype(np.float32).tobytes(),check=True); return p
def fondus(x,a,b):
    n,m=int(a*F),int(b*F)
    if n: x[:n]*=np.sin(np.linspace(0,np.pi/2,n))[:,None]
    if m: x[-m:]*=np.cos(np.linspace(0,np.pi/2,m))[:,None]
    return x
def niveau(x,cible,f='/tmp/_n.wav'):
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(F),'-ac','2','-i','-',f],input=x.astype(np.float32).tobytes(),check=True); g=10**((cible-lufs(f))/20); pic=np.abs(x).max()*g; return x*(g if pic<0.89 else g*0.89/pic)
# ------------------------------------------------------------ musiques : [fichier, début, fin, fondu d'entrée, de sortie]
M={'mystere du couloir':("Hidden Truth",0,95,.2,3),'la clairiere':("Magic in the Garden",0,137,.4,3),'le hameau':("Komiku - Mushrooms",0,61.5,.05,1.5),'dans les herbes':("Komiku - De l'herbe sous les pieds",3,123,1.5,5),'le feu de camp':("Bonfire",0,97,.3,3),'la valse du kiosque':("A Waltz For Naseem",36,150,2,5),'la deesse':("Infinite Wonder",2,128,2,6),
 'la maison':("Champ de tournesol",3.4,116,.6,4),'la cuisine':("Hopeful",0,109,.05,2.5),'la bibliotheque':("Nostalgic Piano",0,128,.05,5),'le grand arbre':("Painting Room",0,101,.4,3),'la chambre d amis':("Komiku - Night in a seashell",0,63.6,.1,2),'l atelier':("From Page to Practice",0,122,.3,5),'la serre':("Midnight in the Green House",0,132,.4,5),'les bains':("Infinite Peace",0,72,.5,3),'le bassin':("Pond",0,146,.4,4),'la chambre de la deesse':("Isolation Waltz",0,128,.3,6),'la salle cachee':("Romantic Inspiration",0,92,.5,5),'le tourne disque':("Neptunian Princess",0,112,.05,4)}
# ------------------------------------------------------------ ambiances en boucle : la fin se fond dans le début
def boucle(x,k): n=int(k*F); a=x[:-n].copy(); w=np.linspace(0,1,n)[:,None]; a[:n]=a[:n]*np.sqrt(w)+x[-n:]*np.sqrt(1-w); return a
A={'amb oiseaux':(SFX+'/sfx-10/ambient-bird-sounds/birds-isaiah658_0.ogg',0,None,3,-30),'amb grillons':(SFX+'/sfx-9/crickets-ambient-noise-loopable/crickets_1.mp3',0,None,.4,-34),'amb gouttes':(SFX+'/sfx-12/dripping-water-loop/atmosbasement.mp3_.flac',0,None,1.5,-32),'amb feu':(SFX+'/sfx-9/fireplace-sound-loop/fire.wav',0,None,2,-28),'amb bouilloire':(SFX+'/sfx-11/boiling-water-loops/cooking_with_cover_01.ogg',0,None,.6,-34),'amb vent':(SFX+'/sfx-3/windy-ambient-noise/windy_ambiance_0.ogg',20,42,4,-32),'amb horloge':(SFX+'/sfx-12/ticking-clock-0/ticking_clock/clock-1.wav',0,None,0,-34)}
if quoi in('tout','musiques'):
    for n,(f,a,b,i,o) in M.items(): x=niveau(fondus(lire(f'{MUS}/{f}.mp3',a,b-a),i,o),-19); x=np.vstack([x,np.zeros((int(1.2*F),2),np.float32)]); ecrire(x,S+n+'.mp3','80k'); print(n,round(len(x)/F),'s',os.path.getsize(S+n+'.mp3')//1024,'Ko')
if quoi in('tout','ambiances'):
    for n,(f,a,t,k,c) in A.items(): x=lire(f,a,t); x=boucle(x,k) if k else x; x=niveau(x,c); ecrire(x,S+n+'.mp3','64k'); print(n,round(len(x)/F,1),'s',os.path.getsize(S+n+'.mp3')//1024,'Ko')
# ------------------------------------------------------------ bruitages : des enregistrements, montés
def vite(x,v): n=int(len(x)/v); i=np.arange(n)*v; j=np.minimum(i.astype(int),len(x)-2); k=(i-j)[:,None]; return x[j]*(1-k)+x[j+1]*k
def pic(x,p=1.0): return x*p/max(1e-6,np.abs(x).max())
def mix(d,L):
    o=np.zeros((int(d*F),2),np.float32)
    for t,x,g in L: a=int(t*F); b=min(len(o),a+len(x)); o[a:b]+=x[:b-a]*g
    return o
def env(x): return x[::-1].copy()
V=VC+'/Idiophones/Struck Idiophones/'; hc=lambda n: pic(lire(f'{V}Hand Chimes/sus_{n}_r01_main.wav',0,5)); tb=lambda n: pic(lire(next(f'{V}Tubular Bells 1/{q}' for q in sorted(os.listdir(V+'Tubular Bells 1')) if q.startswith('chimes_'+n+'_')),0,5)); gong=lambda n,t=9: pic(lire(f'{V}Gong 1/{n}.wav',0,t)); wc=lambda n,t=9: pic(lire(f'{V}Mark Trees/Legacy/{n}.wav',0,t)); H=VC+'/Chordophones/Composite Chordophones/Concert Harp/'; harpes=sorted(os.listdir(H)); hp=lambda n: pic(lire(H+next(q for q in harpes if q.startswith('KSHarp_'+n+'_')),0,4)); FS=SAF+'/freesound.org/'; O=SFX+'/'
B={}
def son(n,x,i=.004,o=.25,p=.80,br='72k',ac=1): x=fondus(pic(x,p),i,min(o,len(x)/F*.6)); f='/tmp/_s.mp3'; ecrire(x,f,br,ac); B[n]='data:audio/mpeg;base64,'+base64.b64encode(open(f,'rb').read()).decode()
if quoi in('tout','bruitages'):
    # la déesse : la lumière se rassemble (gong à l'envers), éclate (gong profond, carillon, harpe), puis la tablette s'ouvre
    son('deesse souffle',mix(4.2,[(0,env(vite(gong('gong_f',5.2),1.3))[:int(4.0*F)],.8),(0.4,env(wc('windchimes_asc1',3.6)),.30),(1.0,env(vite(hp('E3'),1.0))[:int(3.0*F)],.28)]),.5,.08,.85,'80k',2)
    son('deesse eclat',mix(7.5,[(0,vite(gong('gong_fff',10),.72),.75),(0,vite(gong('gong_f',9),1.0),.35),(.05,wc('windchimes_desc1',7),.38)]+[(.10+i*.055,hp(n),.24-.010*i) for i,n in enumerate(['A2','E3','A4','B3','C5','E5','A6'])]+[(.9,hc('A4'),.22),(1.25,hc('E5'),.18)]),.002,2.2,.95,'88k',2)
    son('deesse tablette',mix(3.4,[(0,hc('E3'),.55),(.09,hc('A4'),.36),(.20,hc('E5'),.26),(0,wc('windchimes_slowAsc1',3.2),.16)]),.01,1.4,.62,'72k',2)
    # le carillon de l'arbre : tubes de cloches et carillons à main, en fa dièse mineur comme la harpe de la cour
    son('carillon arbre',mix(6.5,[(0,tb('F#3'),.55),(.24,hc('A4'),.42),(.46,hc('E4'),.36),(.70,hc('F#4'),.40),(.98,hc('A4'),.36),(1.22,hc('E5'),.34),(1.55,hc('F#5'),.32),(1.6,wc('windchimes_random',4.6),.16),(2.1,tb('C4') if 0 else hc('A4'),.20)]),.002,2.2,.80,'80k',2)
    for i,n in enumerate(['A4','E4','F#4','C5','E5','F#5','A#5' if 0 else 'G#5','C6'],1): son(f'note {i}',mix(2.6,[(0,hc(n),1)]),.002,1.4,.55,'56k')
    c=VC+'/Membranophones/Struck Membranophones/Conga/'
    for i,f in enumerate(['Conga_HitN_v3_rr1_Sum','Conga_HitFM_v2_rr1_Sum','Quinto_HitN_v3_rr1_Sum','Tumba_HitN_v3_rr1_Sum','Conga_HitN_v3_rr2_Sum'],1): son(f'tam tam {i}',lire(c+f+'.wav',0,1.1),.001,.4,.85,'64k')
    g=FS+'188037__antumdeluge__guitar-strumming.wav'; son('guitare 1',lire(g,.03,1.05),.003,.25,.7); son('guitare 2',lire(g,1.05,1.8),.003,.5,.7); son('guitare 3',lire(FS+'452886__christ__strumming-guitar.m4a',1.30,3.6),.003,.9,.7); son('guitare 4',lire(O+'sfx-10/guitar-tune/guitar.flac'),.003,.6,.7)
    son('harpe monte',lire(FS+'505063__olver__harp-glissando-up.wav',16.30,4.4),.01,1.6,.70,'80k',2); son('harpe descend',lire(FS+'505064__olver__harp-glissando-down.wav',12.02,4.6),.01,1.6,.65,'80k',2)
    son('balancoire',lire(O+'sfx-9/tree-creaking/tree_creak.flac',.2,2.2),.02,.5,.6)
    son('gelee',mix(.9,[(0,lire(O+'sfx-3/squish-sounds-effects/squish_02.mp3'),.7),(.22,vite(lire(O+'sfx-3/squish-sounds-effects/squish_04.mp3'),1.25),.4)]),.002,.2,.6)
    for i,k in enumerate([7,4,13,3],1): son(f'feuillage {i}',lire(O+f'sfx-12/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle{k:02d}.flac'),.05,.6,.5)
    for i,k in enumerate([1,3,5,6,7,8],1): son(f'oiseau {i}',lire(O+f'sfx-11/forest-bird-sounds/forest_birds/Forest Birds/Forest Birds {k}.wav'),.02,.3,.5,'56k')
    for i,(a,b) in enumerate([('L',1),('R',1),('L',2),('R',2),('L',3),('R',3)],1): son(f'pas herbe {i}',lire(O+f'sfx-11/fantozzis-footsteps-grasssand-stone/Fantozzi-footsteps/Fantozzi-footsteps/flac/Fantozzi-Sand{a}{b}.flac'),.002,.08,.6,'56k')
    for i,(a,t) in enumerate([(11.0,.7),(17.0,1.2),(21.72,1.4),(28.38,1.4)],1): son(f'goutte {i}',lire(O+'sfx-10/water-drops/water drops.mp3',a,t),.004,.3,.5,'56k')
    r=O+'sfx-9/fabric-rustling/rustling.ogg'; son('tissu 1',lire(r,8.40,1.2),.03,.4,.45); son('tissu 2',lire(r,13.15,.95),.03,.3,.45)
    son('miaou',lire(O+'sfx-9/cat-purr-meow/cat_softmew.wav'),.01,.3,.5); son('ronron',np.vstack([lire(O+'sfx-9/cat-purr-meow/cat_purrsleepy_loop.wav')]),.4,1.2,.45)
    # le portail : l'air s'engouffre, un gong très grave, une pluie de clochettes
    son('portail ouvre',mix(8.0,[(0,env(vite(gong('gong_mf',4.0),1.6))[:int(1.9*F)],.55),(1.8,vite(gong('gong_fff',11),.60),.85),(1.8,lire(O+'sfx-3/air-whoosh/whoosh2_0.wav'),.55),(1.9,wc('windchimes_fastAsc1',6),.35),(2.0,lire(FS+'505063__olver__harp-glissando-up.wav',21.28,4.2),.40),(3.6,hc('F#5'),.14)]),.05,2.4,.95,'88k',2)
    son('portail vibre',mix(3.0,[(0,vite(gong('gong_mf',6),.5),.8),(0,lire(O+'sfx-10/wind-whoosh-loop/wind woosh loop.ogg',0,3),.35)]),.10,1.2,.7,'64k',2)
    son('coeur',mix(1.1,[(0,vite(lire(c+'Tumba_HitN_v2_rr1_Sum.wav',0,.8),.42),1),(.26,vite(lire(c+'Tumba_HitN_v1_rr1_Sum.wav',0,.8),.40),.75)]),.004,.3,.8,'56k')
    p=NIV+'/bruitages.js'; T=open(p,encoding='utf8').read(); D=dict(re.findall(r'"([^"]{2,40})":\s*"(data:[^"]+)"',T)); D.update(B)
    open(p,'w',encoding='utf8').write('/* Bruitages et voix du niveau 3.6 (voir sons/Sources et licences.txt) */\nwindow.BRUITS36 = {\n'+',\n'.join(f' "{n}": "{u}"' for n,u in D.items())+'\n};\n'); print(len(B),'sons ajoutés',len(D),'en tout',os.path.getsize(p)//1024,'Ko'); print(' '.join(f'{n}:{len(u)*3//4//1024}' for n,u in B.items()))
