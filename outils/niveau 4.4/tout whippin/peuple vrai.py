from couper import *
from PIL import ImageOps
H=236; P={}; SRC_={}
def norm(L,h=H,commun=True):   # même échelle et même sol pour toutes les poses d'un être
    L=[i.convert('RGBA') for i in L]
    if commun and len({i.size for i in L})==1 and len(L)>1:
        bb=[i.getchannel('A').point(lambda v:255 if v>12 else 0).getbbox() for i in L]; x0,y0,x1,y1=min(b[0] for b in bb),min(b[1] for b in bb),max(b[2] for b in bb),max(b[3] for b in bb); L=[i.crop((x0,y0,x1,y1)) for i in L]
    else: L=[rogner(i) for i in L]
    k=min(h/L[0].height,300/max(i.width for i in L)); return [i.resize((max(1,round(i.width*k)),max(1,round(i.height*k))),Image.LANCZOS if k<1 else Image.BICUBIC) for i in L]
def ajoute(n,av,ap=None,src='',**k): L=norm(av+(ap or []),**k); P[n]=(L[:len(av)],L[len(av):]); SRC_[n]=src
def livre(n,d,f,src,boite=None,ote=None,**k):
    im=fond(Image.open(tr(d,f)),boite=boite,**k)
    if ote:   # retire une couleur (disque, cœur) derrière lui
        a=np.array(im).astype(np.float32); c=np.array(ote,np.float32); m=(np.abs(a[...,:3]-c).max(2)<30); l,q=nd.label(m); t=nd.sum(m,l,range(1,q+1)); big=np.isin(l,[i+1 for i in range(q) if t[i]>1500]); a[...,3]*=1-cv2.GaussianBlur(nd.binary_dilation(big,iterations=1).astype(np.float32),(0,0),.7); l,q=nd.label(a[...,3]>60); t=nd.sum(a[...,3]>60,l,range(1,q+1)); a[...,3]*=nd.binary_dilation(l==(int(np.argmax(t))+1),iterations=2); im=rogner(Image.fromarray(a.astype(np.uint8)))
    ajoute(n,[im],None,src)
o1=lambda d,r,i=0,R=O:Image.open(og(d,r,R)[i])
BR='L. Leslie Brooke, Johnny Crow (1903-1907) et The Golden Goose Book (1905)'; DE='W. W. Denslow, Denslow’s Mother Goose (1901) et Humpty Dumpty (1903)'; HO='Heinrich Hoffmann, Struwwelpeter (1845)'; CA='Randolph Caldecott, Picture Book no 1 (vers 1879)'
for n,d,f,s,k in [('elephant',JG,'image28.jpg',BR,{}),('hippos',JG,'image25.jpg',BR,{}),('pingouins',JG,'image005.jpg',BR,{}),('rat a plume',JG,'image11.jpg',BR,{}),('elephant trompe',JP,'040.jpg',BR,{}),('flamant',JP,'015.jpg',BR,{}),('triste en habit',JP,'019.jpg',BR,{}),('chevre a canne',JP,'024.jpg',BR,{}),('kangourou',JP,'036.jpg',BR,{}),
 ('vieux barbu',GG,'g011.png',BR,{}),('encapuchonne',GG,'g021.png',BR,{}),('cochon au chapeau',GG,'g050.png',BR,{}),('loup assis',GG,'g059.png',BR,{}),('femme a genoux',GG,'g086.png',BR,{}),('roi et reine',GG,'g027.png',BR,{}),
 ('roi sur son trone',DM,'img023.jpg',DE,{}),('cavaliere',DM,'img053.jpg',DE,{}),('cuisiniere',DM,'img055.jpg',DE,dict(ote=(211,84,46))),('bergere',DM,'img059.jpg',DE,{}),('abeille',DM,'img063.jpg',DE,{}),('jardiniere',DM,'img017.jpg',DE,{}),('trompettiste',DM,'img049.jpg',DE,{}),('patissier',DM,'img065.jpg',DE,dict(boite=(0,0,.60,1))),('oie geante',DM,'img100.jpg',DE,{}),('panier volant',DM,'img051.jpg',DE,dict(boite=(0,0,1,.735))),('violoncelliste',DM,'img069.jpg',DE,dict(ote=(209,82,45))),('oeuf',DH,'pic07a.png',DE,{}),]:
    try: livre(n,d,f,s,**k)
    except Exception as e: print('livre',n,repr(e)[:120])
OG='OpenGameArt, CC0 : '
def essai(n,f):
    try: f()
    except Exception as e: print('oga',n,repr(e)[:120])
def fr(d,r,idx,R=O): L=[p for p in og(d,r,R) if os.path.isfile(p) and p.endswith('.png')]; L=sorted(L,key=lambda p:[int(x) for x in re.findall(r'\d+',os.path.basename(p))] or [0]); return [Image.open(L[i]) for i in idx if i<len(L)]
essai('chat',lambda:ajoute('chat roux',fr('cat-dog','/cat/Idle',[0,5]),fr('cat-dog','/cat/Jump',[2,4,6]),OG+'pzUH, Cat & Dog'))
essai('citrouille',lambda:ajoute('citrouille',fr('jack-o','png/Idle',[0,5]),fr('jack-o','png/Jump',[2,4,6]),OG+"pzUH, Jack o' Lantern"))
essai('zombie',lambda:ajoute('zombie rose',fr('the-zombie','female/Idle',[0,7]),fr('the-zombie','female/Attack',[1,4]),OG+'pzUH, The Zombie'))
essai('croco',lambda:ajoute('enfant croco',fr('bevouliin','transparent PNG/idle/',[0,1]),fr('bevouliin','transparent PNG/jump (up|fall)/',[0,1]),OG+'bevouliin.com, Crocodile Mascot'))
essai('croise',lambda:ajoute('croise rouge',fr('chibi-crus','attack a/',[3,4]),fr('chibi-crus','idle a/',[0,6]),OG+'overcrafted, Chibi Crusader'))
essai('lapin',lambda:ajoute('lapin aux gants',fr('rabbit-1','Sprites/Idle',[0,4]),fr('rabbit-1','Sprites/Win',[1,3,5]),OG+'sonild, Rabbit'))
essai('pingouin',lambda:ajoute('gros pingouin',fr('penguin','walk',[0,3]),fr('penguin','jump',[0]),OG+'PWL, Penguin'))
essai('capitaine',lambda:ajoute('capitaine',fr('mr-captain','captain_idle',[0,2]),None,OG+'overcrafted, Mr. Captain'))
essai('paysan',lambda:ajoute('paysan au rateau',fr('peasantanimated','sequences/idle/',[0,24]),None,OG+'ruberboy, Peasant'))
essai('requin',lambda:ajoute('requin pirate',fr('shark-char','animation2_',[0,6]),fr('shark-char','animation2_',[3,9,15]),OG+'characterart, Shark'))
essai('squelette',lambda:ajoute('squelette viking',[rogner(Image.open(og('skeleton-warrior-2',r'attack\.png')[0]).crop((0,0,715,1040)))],None,OG+'sonild, Skeleton Warrior'))
for q,n in (('Female adventurer','femaleAdventurer'),('Female person','femalePerson'),('Male adventurer','maleAdventurer'),('Male person','malePerson'),('Robot','robot'),('Zombie','zombie')): essai(n,lambda:ajoute('toon '+n,fr('toon-char',q+'/PNG/Poses HD/character_'+n+'_idle',[0]),fr('toon-char',q+'/PNG/Poses HD/character_'+n+'_cheer',[0,1]),OG+'Kenney, Toon Characters'))
essai('polaire',lambda:ajoute('ours polaire',fr('cute-polar','POLAR/OUTFIT/01-Idle/01-Idle/',[0,6]),fr('cute-polar','POLAR/OUTFIT/03-Walk/02-Walk_Happy/',[1,4,7,10]),OG+'Segel, Cute Polar Bear'))
essai('apprenti',lambda:ajoute('apprenti chevalier',fr('trainee','Idle_',[0,6]),fr('trainee','Attack/No Effect',[2]),OG+'Segel, Trainee Knight'))
essai('chatreine',lambda:ajoute('chat reine',fr('cat-chess',r'whtqueen',[0]),None,OG+'OgreofWart, Cat Chess Set')); essai('chatroi',lambda:ajoute('chat roi',fr('cat-chess',r'blkking',[0]),None,OG+'OgreofWart, Cat Chess Set'))
for f,n in (('The Blue Knight','chevalier bleu'),('The Bard','barde'),('The Dragon Snake','serpent dragon')): essai(n,lambda:ajoute(n,[o1('some-random',f)],None,OG+'BenjaTheMaker'))
essai('pieuvre',lambda:ajoute('pieuvre',[o1('octopus','EvilOctopus')],None,OG+'Nia Mi, Octopus'))
essai('mage',lambda:ajoute('mage bleu',[Image.open(og('wizard-5','wizard_idle')[0]).crop((0,0,163,185))],None,OG+'Warspawn, Wizard'))
essai('sorciere',lambda:ajoute('petite sorciere bleue',fr('little-witch','JumpIdle',[0,6]),fr('little-witch','JumpIdle',[9,11]),OG+'VinnNo.0, Little Witch'))
essai('singe',lambda:ajoute('grand singe',[o1('cartoon-animals','monkey_1',0,O2)],None,OG+'RayB2')); essai('ours h',lambda:ajoute('ours a la hache',[o1('cartoon-animals','axe bear',0,O2)],None,OG+'RayB2')); essai('chien',lambda:ajoute('chien en armure',[o1('cartoon-animals','brave dog',0,O2)],None,OG+'RayB2'))
essai('kimono',lambda:ajoute('fille au kimono',[o1('monster-girl','png',0,O2)],None,OG+'HachiStudio'))
essai('ogre',lambda:ajoute('ogre porteur',[fond(o1('ogre','ogre.jpg').crop((6,4,425,476)),tol=22)],None,OG+'Remi, Ogre'))
essai('roche',lambda:ajoute('monstre de pierre',[fond(o1('stylized-rock','.').crop((150,280,1480,1500)).resize((665,610)),tol=95)],None,OG+'Gman2099'))
essai('arbre',lambda:ajoute('homme arbre',[o1('treeman','png')],None,OG+'foxhop, Treeman'))
essai('oiseau',lambda:ajoute('oiseau bleu',[fond(Image.open(glob.glob(O+'fantasy-concepts/*.png')[0]).convert('RGB').crop((250,0,1560,1330)).resize((655,665)),tol=20)],None,OG+'fantasy concepts')); essai('lezard',lambda:ajoute('lezard cuirasse',[fond(Image.open(glob.glob(O+'fantasy-concepts-2/*.png')[0]).convert('RGB').crop((0,0,1300,800)).resize((650,400)),tol=20)],None,OG+'fantasy concepts 2'))
essai('dragon',lambda:ajoute('dragon gris',[fond(o1('fantasy-concepts-2','png').convert('RGB').crop((960,300,2784,1599)).resize((912,650)),tol=20)],None,OG+'fantasy concepts 2'))
for f,n in (('Han Male Whole','lettre Han'),('Qing Female Whole','dame Qing'),('Tang Female Whole','dame Tang'),('Yuan Male Whole','cavalier Yuan'),('Song Male Whole','monsieur Song'),('Ming Male Whole','monsieur Ming')): essai(n,lambda:ajoute(n,[o1('ancient-chin',f)],None,OG+'nessava, Ancient Chinese Characters'))
def fermier(): a=Image.open(og('medieval-citizens',r'down_idle')[0]); L=[]; [ (a.seek(i),L.append(a.convert('RGBA'))) for i in range(getattr(a,'n_frames',1))]; ajoute('fermier en pixels',[L[0]],[L[len(L)//2],L[-1]],OG+'hnnnnnnn, Medieval Citizens')
essai('fermier',fermier)
for f,n in (('Stain Glass Menagerie Chimera.png','chimere de vitrail'),('Solar Power Cockrel.png','coq soleil'),('Thousandfold Prince.png','prince aux mille plis')): essai(n,lambda:ajoute(n,[o1('12-public',re.escape(f))],None,OG+'titleknown, 12 Boss Sprites'))
def planche():   # range tout sur une seule image
    D='/home/claude/depot/assets/Tout Whippin/'; W=2048; T=[(k,q,i,im) for k,(a,b) in P.items() for q,L in enumerate((a,b)) for i,im in enumerate(L)]; T.sort(key=lambda t:-t[3].height); x=y=hr=0; pos={}
    for t in T:
        im=t[3]
        if x+im.width+4>W: x=0; y+=hr+4; hr=0
        pos[t[:3]]=(x,y,im.width,im.height); x+=im.width+4; hr=max(hr,im.height)
    A=Image.new('RGBA',(W,y+hr+2)); [A.paste(t[3],pos[t[:3]][:2]) for t in T]; bx=pos[('panier volant',0,0)]; A.paste((0,0,0,0),(bx[0]+int(bx[2]*.635),bx[1]+int(bx[3]*.945),bx[0]+bx[2],bx[1]+bx[3])); A.save(D+'peuple vrai.webp',quality=84,method=6,alpha_quality=88); J={k:[[pos[(k,q,i)] for i in range(len(L))] for q,L in enumerate((a,b))] for k,(a,b) in P.items()}
    open('/home/claude/depot/niveaux/4.4 Le médaillon des merveilles/peuple vrai.js','w',encoding='utf8').write("/* Où se trouve chaque habitant sur la planche « peuple vrai » : [poses éteint], [poses quand il se souvient]. Fait par outils/niveau 4.4/peuple vrai.py */\nwindow.PEUPLE_VRAI44 = "+json.dumps(J,ensure_ascii=False,separators=(',',':'))+';\n'); print(A.size,os.path.getsize(D+'peuple vrai.webp')//1024,'Ko'); json.dump(SRC_,open('/home/claude/n46/sources peuple.json','w'),ensure_ascii=False,indent=1)
if __name__=='__main__':
    n=11; L=list(P.items()); w,h=226,262; c=Image.new('RGB',(n*w,((len(L)+n-1)//n)*h),(126,128,136)); from PIL import ImageDraw; g=ImageDraw.Draw(c)
    for i,(k,(a,b)) in enumerate(L):
        im=(b or a)[len(b)//2 if b else 0]; x,y=(i%n)*w,(i//n)*h; im2=im.copy(); im2.thumbnail((w-6,h-16)); c.paste(im2,(x+(w-im2.width)//2,y+h-im2.height-2),im2); g.text((x+3,y+1),f'{k} {len(a)}+{len(b)}',fill=(255,255,0))
    c.save('/tmp/pv.jpg',quality=85); print(len(P))
    planche()
