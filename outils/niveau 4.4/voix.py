# Voix du farfadet au niveau final : nettoyage, découpe, sous-titres mot à mot, formes de bouche (25 images par seconde)
import json,re,subprocess,numpy as np,soundfile as sf,os,sys
SR=48000; N="/home/claude/depot/niveaux/4.4 Le médaillon des merveilles/"
F="highpass=f=75,afftdn=nr=12:nf=-45:tn=1,equalizer=f=230:t=q:w=1.1:g=-2.2,equalizer=f=450:t=q:w=1.4:g=-1.5,equalizer=f=3200:t=q:w=1.2:g=2.4,equalizer=f=9000:t=h:w=3000:g=2,deesser=i=0.3,acompressor=threshold=-26dB:ratio=2.8:attack=5:release=110:makeup=3"
subprocess.run(['ffmpeg','-v','error','-y','-i','src/voix.wav','-af',F,'-ar',str(SR),'-c:a','pcm_f32le','voix/propre.wav'],check=True)
a,_=sf.read('voix/propre.wav',dtype='float32'); M=json.load(open('asr/mots.json')); T=[t for g in M for t in g['tk']]
L=[('intervenir',.52,13.02,"Hum hum… Il est temps pour moi d'intervenir, jeunes gens ! Mouah-ah-ah ! Voyez-vous la structure là-bas ? Il s'agit du temple mémoriel, celui créé par la sainte déesse Romanus avant sa mort."),
('reunir',13.45,17.9,"C'est là-bas que vous réunirez vos artefacts pour reformer le médaillon des merveilles !"),
('gaffe',18.42,19.95,"Oh, et faites gaffe."),
('horde',20.55,25.35,"Il y a une horde de souvenirs à vos trousses. Allez, on se revoit tout à l'heure, bye bye !"),
('coup de main',26.32,28.7,"Bon, allez… je vais leur donner un petit coup de main."),
('tiens',29.3,36.3,"Tiens, tiens, tiens, vous avez réussi, bravo mes petits malicieux ! Je suis maintenant votre ultime épreuve !"),
('presente',36.58,41.2,"Je me présente : je suis le farfadet malicieux, maître des entourloupes et gardien des secrets."),
('divinite',41.52,50.1,"Je suis une divinité super cosmique, intergalactique, interdimensionnelle, multiverselle, qui transcende le temps, l'espace, la réalité et l'argent volé par le RN."),
('ami',50.66,52.95,"N'ayez crainte, je suis ici en tant qu'ami."),
('narrateur',53.75,61.1,"Mais aussi parce que je suis, comme on pourrait dire, une sorte de narrateur. Je suis d'ailleurs ami avec le vôtre, mouah-ah-ah !"),
('pimenter',61.42,68.6,"Enfin bref, ce que je veux dire, c'est que j'aime pimenter un peu mes plats, à ma sauce. Alors je vous propose une ultime épreuve !"),
('il s agit',69.13,70.95,"Eh bien, il s'agit du…"),
('questions pour',71.4,73.55,"QUESTIONS POUR UN WHIPPAIN !!!"),
('bienvenue',74.08,76.2,"Bienvenue à Questions pour un Whippain,"),
('emission',76.54,87.3,"l'émission favorite des entités intra-cosmologico-dimensionnelles astralo-quantico-stellaires du grand vortex inster… putain, c'est trop long à lire, cette merde… de la nébuleuse supraluminique !"),
('regles',87.3,94.1,"Pour rappel, voici les règles : dix questions, un duo de vainqueurs, et un seul et unique whippain à la clé !"),
('candidats',94.65,103.05,"Et en premier duo de candidats, nous accueillons Roromanus et Cacasouille, venues tout droit du monde des souvenirs, du royaume de Tout Whippin !"),
('ma gauche',103.8,106.45,"Et à ma gauche, voici un duo que vous connaissez bien !"),
('adversaires',107.32,114.9,"Émilien des douze coups de pied au cul, et Nhal'Zorath, Celui qui pourrit les étoiles avant leur naissance."),
('duel',115.23,128.95,"Ces deux duos vont devoir se défier dans un quiz concocté, en répondant à des questions sur le seul et unique : moi-même ! Des questions centrées uniquement sur moi, moi, moi, moi, moi, moi ! Mouah-eh-eh ! Que le duel commence !"),
('q1',129.22,132.6,"Première question : quel est mon deuxième prénom ?"),
('bonne 1',133.15,134.45,"Bonne réponse !"),('mauvaise 1',134.62,136.1,"Mauvaise réponse !"),('mauvaise 2',136.72,138.65,"Non non, mauvaise réponse !"),('mauvaise 3',139.1,141.5,"Hmm, non, mauvaise réponse."),('bonne 2',141.7,143.6,"Oui, bonne réponse !"),('bonne 3',143.78,146.1,"C'est une excellente réponse !"),
('q2',146.57,149.7,"Deuxième question : quelle est ma date d'anniversaire ?"),('q3',150.38,153.05,"Troisième question : quel est mon plus grand rêve ?"),('q4',153.62,156.8,"Quatrième question : quelle est ma plus grande phobie ?"),('q5',157.1,160.1,"Cinquième question : quelle est ma couleur préférée ?"),('q6',160.55,163.7,"Sixième question : quel est mon plat préféré ?"),('q7',164.6,168.45,"Septième question : qu'est-ce que je déteste le plus dans la vie ?"),('q8',169.2,172.3,"Huitième question : quelle est mon obsession du moment ?"),('q9',172.57,175.4,"Neuvième question : quel est mon métier de rêve ?"),('q10',175.83,179.5,"Dixième question : quelle est ma destination de rêve ?")]
def lufs(x):
    y=np.r_[x,np.zeros(SR//2,'f4')] if len(x)>3*SR else np.tile(x,4); sf.write('/tmp/l.wav',y,SR); o=subprocess.run(['ffmpeg','-hide_banner','-i','/tmp/l.wav','-af','ebur128=framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr
    return float([l for l in o.splitlines() if 'I:' in l][-1].split()[1])
REG=[('eau|au|ô|on(?![aeiouyn])|om(?=[bp])|o(?!u|i)','O',1.4),('ou|û|ù|u(?!i)','U',1.3),('oi','UA',1.6),('an|am(?=[bp])|en(?![aeiouyn])|em(?=[bp])|ain|ein|in(?![aeiouyn])|un(?![aeiouyn])|a|à|â','A',1.5),('é|è|ê|ai|ei|es(?=$)|er(?=$)|ez|i|î|y|ui|e(?!$|nt$|s$)','E',1.2),('ph|f|v','F',.8),('b|p|m','repos',.7),('ch|j|ge','U',.7),('[a-zç]','',.35)]
def bouches(mot):
    m=mot.lower(); R=[]; i=0
    while i<len(m):
        for rg,b,p in REG:
            k=re.compile(rg).match(m,i)
            if k: 
                if b=='UA': R+=[('U',p/2),('A',p/2)]
                else: R.append((b,p))
                i=k.end(); break
        else: i+=1
    return R or [('E',1)]
S={}
for n,d,f,tx in L:
    i0,i1=int(d*SR),int(f*SR); s=a[i0:i1].copy(); g=int(.015*SR); s[:g]*=np.linspace(0,1,g)**2; h=int(.07*SR); s[-h:]*=np.linspace(1,0,h)**1.5
    s*=10**((-16.0-lufs(s))/20); pic=np.abs(s).max(); lim=.89
    if pic>lim: s=np.where(np.abs(s)>.6,np.sign(s)*(.6+(lim-.6)*np.tanh((np.abs(s)-.6)/(lim-.6))),s)
    sf.write('/tmp/v.wav',s,SR); subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/v.wav','-ac','1','-b:a','96k',N+f'voix/{n}.mp3'],check=True)
    e=np.array([np.sqrt(np.mean(s[k*1920:(k+1)*1920]**2)+1e-12) for k in range(int(np.ceil(len(s)/1920)))]); en=np.clip(e/np.percentile(e,92),0,1.2)
    tk=[(t-d,k) for t,k in T if d-.12<=t<=f]; mots=[]
    for t,k in tk:
        if k.startswith((' ','▁')) or not mots: mots.append([t,k.strip(' ▁')])
        else: mots[-1][1]+=k
    mots=[m for m in mots if re.search(r'\w',m[1])]; nb=len(en); B=['repos']*nb
    for j,(t,m) in enumerate(mots):
        fin=mots[j+1][0] if j+1<len(mots) else len(s)/SR-.05; fin=min(fin,t+.13*max(2,len(m)))
        P=[]; 
        for w in re.findall(r"\w+",m): P+=bouches(w)
        tot=sum(p for _,p in P); u=t; der='E'
        for b,p in P:
            dt=(fin-t)*p/tot; b=b or der; der=b if b!='repos' else der
            for k in range(max(0,int((u-.04)/.04)),min(nb,int((u+dt-.04)/.04)+1)): B[k]=b
            u+=dt
    B=[b if en[k]>.12 else 'repos' for k,b in enumerate(B)]
    # sous-titres : les mots du texte écrit, posés sur les mots entendus (position relative)
    W=tx.split(' '); tw=[m[0] for m in mots] or [0]; cs=np.cumsum([0]+[len(w) for w in W])[:-1]/max(1,sum(len(w) for w in W)); ce=np.cumsum([0]+[len(m[1]) for m in mots])[:-1]/max(1,sum(len(m[1]) for m in mots)) if mots else np.array([0.]); q=np.interp(cs,ce,tw)
    S[n]=dict(duree=round(len(s)/SR,2),texte=tx,mots=[round(float(x),2) for x in q],bouche=B,niveau=[round(float(x),2) for x in en]); print(f'{n:16s}{len(s)/SR:6.2f}s  mots {len(mots)}/{len(W)}')
open(N+'voix du farfadet.js','w').write('/* Voix du farfadet au niveau final : durée, texte, heure de chaque mot, forme de bouche et niveau par image (25 par seconde). Fabriqué par outils/niveau 4.4/voix.py */\nwindow.VOIX44='+json.dumps(S,ensure_ascii=False,separators=(',',':'))+';\n')
