from kit import *
ARK=L3+'arkkane/%03d.glb'; LOU='/home/claude/louenn/Les asset donné par Louenn/'
def ark(L,cle,n,**k): return L.modele(cle,ARK%n,**k)
def roche(L,x0,x1,y0,y1,z=-1.5,bas=True):   # la coupe dans la roche, au-dessus et au-dessous du passage
    L.plan((x1,y0,z),(x0-x1,0,0),(0,y1-y0,0),'mur',teinte=(.10,.10,.13),dens=.12,groupe='coupe')
def pilastre(L,x,z,h,face=-1,l=.55,p=.28,mat='pierre',t=None,groupe=''):
    z0,z1=(z-p,z) if face<0 else (z,z+p); L.boite(x-l/2,x+l/2,.42,h-.34,z0,z1,mat,'aAc' if face<0 else 'aAC',teinte=t,groupe=groupe); e=.07
    for (a,b,q) in ((0,.34,e),(.34,.42,e*.5),(h-.34,h-.26,e*.5),(h-.26,h,e)): L.boite(x-l/2-q,x+l/2+q,a,b,z0-(q if face<0 else 0),z1+(q if face>0 else 0),mat,'aAcbB' if face<0 else 'aACbB',teinte=t,groupe=groupe)
HT=6.6   # hauteur des murs en vue de côté : la pierre remplit toujours l'image, plus jamais de noir au-dessus
def front(L,x0,x1,y=0,z=-1.6,h=2.2,mat='pierre',t=(.86,.88,.96)):   # la tranche du sol, face à nous : une rangée de blocs, puis le mur dans l'ombre
    L.boite(x0,x1,y-.34,y,z-.14,z,mat,'cB',teinte=t,dens=.8); L.plan((x1,y-h,z),(x0-x1,0,0),(0,h-.34,0),mat,teinte=(t[0]*.55,t[1]*.55,t[2]*.6),dens=.4)
def jonction(L,x,F,H=None,l=1.05,z=.98,mat='pierre',t=(.80,.82,.90),y=0,feu=120,f=0,dup=0):   # un vrai pilier de pierre entre deux pièces, qui cache la tranche des murs
    if dup: l-=.03; z+=.015   # même pilier vu de la pièce voisine : un poil plus petit, pour que les deux ne se battent pas
    H=H or HT; L.boite(x-l/2,x+l/2,y+.42,y+H,z,F,mat,'aAc',teinte=t,dens=.9)
    for (a,b,q) in ((0,.34,.08),(.34,.42,.04),(3.02,3.10,.04),(3.10,3.30,.09)): L.boite(x-l/2-q,x+l/2+q,y+a,y+b,z-q,F,mat,'aAcbB',teinte=t,dens=.7)
    if feu and dup: L.lampe(f,x,y+2.77,z-.21,feu,.13)
    elif feu: L.torche(x,y+2.35,z-.10,1,feu,f)
def debouche(L,x0,x1,z=-1.6,w=1,x=None):   # une lueur froide et douce venue de notre côté : la tranche du sol et les silhouettes restent lisibles
    L.lampe(1,(x0+x1)/2,2.2,-7.5,w*48*(x1-x0),3.2,forme='AREA',l2=(x1-x0)*.8,vers=((x0+x1)/2,.2,0))
def pierres(L,x0,x1,z,PIE,ep=.5,mat='mur',groupe='bloc',**k):   # un pan de mur dont les vraies pierres s'écartent : PIE = [(y0,y1,[(xa,xb),…]),…] du bas vers le haut
    L.points['pierres']=[]; B_=[(y0,y1,sorted(x for p in Q for x in p)) for y0,y1,Q in PIE]
    for (y0,y1,Q),(_,_,xs) in zip(PIE,B_):
        a_,b_=xs[0],xs[-1]; L.mur(x0,a_,y0,y1,z,mat,-1,**k); L.mur(b_,x1,y0,y1,z,mat,-1,**k)
        L.plan((a_,y0,z+ep),(0,0,-ep),(0,y1-y0,0),mat,teinte=(.8,.8,.86)); L.plan((b_,y0,z),(0,0,ep),(0,y1-y0,0),mat,teinte=(.8,.8,.86))
        for p in Q: u0,u1=sorted(p); e=.0025; L.boite(u0+e,u1-e,y0+e,y1-e,z,z+ep,mat,'aAcbB',groupe=groupe,**k); L.points['pierres'].append([u0,u1,y0,y1])
    for (_,y,xa),(_,_,xb) in zip(B_,B_[1:]):
        for lo_,hi_ in ((min(xa[0],xb[0]),max(xa[0],xb[0])),(min(xa[-1],xb[-1]),max(xa[-1],xb[-1]))):
            if hi_-lo_<.02: continue
            if xa[0]<=lo_+1e-6 and xa[-1]>=hi_-1e-6: L.plafond(lo_,hi_,z,z+ep,mat,y)
            else: L.sol(lo_,hi_,z,z+ep,mat,y=y)
    L.plafond(B_[-1][2][0],B_[-1][2][-1],z,z+ep,mat,B_[-1][1])
def grand_couloir(L,x0,x1,pr=1.5,mur='mur',sol='dalles',x_pil=(),trous_sol=(),trous=(),t=None,prof=.4,H=None,cor=3.35):
    H=H or HT; x=x0
    for a_,b_ in sorted(trous_sol)+[(x1,x1)]:
        if a_>x: L.sol(x,a_,-1.6,pr,sol,dens=1.5)
        x=b_
    L.mur(x0,x1,0,H,pr,mur,-1,trous=trous,teinte=t,prof=prof); L.mur(x0,x1,0,H,-1.6,mur,1,teinte=t,dens=.4,groupe='proche'); L.plafond(x0,x1,-1.6,pr,'pierre',H,teinte=(.4,.42,.5),dens=.4)
    for q in x_pil: pilastre(L,q,pr,cor-.1); 
    L.corniche(x0,x1,cor,pr,'pierre',e=.7); front(L,x0,x1); debouche(L,x0,x1)
def galerie(L,x0,x1,h=2.9,pr=1.5,pas=5,fl=.95,mur='mur',sol='dalles',x_arcs=None,trous_sol=(),trous=(),t=None,proche=True,prof=.4):
    x=x0
    for a,b in sorted(trous_sol)+[(x1,x1)]:
        if a>x: L.sol(x,a,-pr,pr,sol,dens=1.5)
        x=b
    L.mur(x0,x1,0,h,pr,mur,-1,trous=trous,teinte=t,prof=prof); L.voute(x0,x1,-pr,pr,h,fl,mur,teinte=(.72,.74,.82))
    if proche: L.mur(x0,x1,0,h,-pr,mur,1,teinte=t,dens=.5,groupe='proche')
    for x in (x_arcs if x_arcs is not None else [x0+pas*(i+.5) for i in range(int((x1-x0)/pas))]):
        L.arc(x,-pr,pr,h,fl,.26,.5,'pierre'); pilastre(L,x,pr,h); 
        if proche: pilastre(L,x,-pr,h,1,groupe='proche')
    roche(L,x0,x1,h+fl+.02,h+fl+4); roche(L,x0,x1,-3,-.02,-pr); 
def couloir():
    L=Lieu('couloir',3,sondes=dict(x0=0,nx=31,dx=1,y0=.5,ny=2,dy=1.2,z0=-.1,nz=1,dz=1)); r=L.r; X=30; G=(17.2,18.7)
    grand_couloir(L,-1.2,X,x_pil=[2.4,7.4,12.4,15.6,20.4,25.4],trous=[(4.9,1.3,.55,2.5,'ogive'),(9.9,1.3,.55,2.5,'ogive'),(22.9,1.3,.55,2.5,'ogive')],prof=.6); jonction(L,X,3.6,dup=1)
    for x in (4.9,9.9,22.9): L.plan((x+.7,.5,2.1),(-1.4,0,0),(0,2.1,0),'pierre',teinte=(.6,.62,.7))
    L.plan((-1.2,0,-1.6),(0,0,3.1),(0,HT,0),'mur',teinte=(.7,.72,.8)); jonction(L,-1.0,1.5,z=.7)
    # objets
    q=ark(L,'colonne',4,h=2.0); q=ark(L,'blocs',18,h=.42); ark(L,'chaine',33,h=.9); ark(L,'lanterne',26,h=.46); ark(L,'torche ark',48,h=.6); ark(L,'cairn',8,h=.9); ark(L,'chaine longue',85,h=1.5); ark(L,'caisses',45,h=.75); ark(L,'jarres',59,h=.8); ark(L,'baril',43,h=.86)
    L.modele('reine',PH+'statue de reine.glb',h=1.62); L.modele('cheval',PH+'statue de cheval.glb',h=.8); L.modele('buste',PH+'buste de marbre.glb',h=.62); L.modele('bouclier',PH+'bouclier normand.glb',h=.95); L.modele('brasero',PH+'brasero de pierre.glb',h=.75)
    L.poser('buste',4.9,.55,1.72,172); L.poser('reine',22.9,.55,1.78,186,.92,rz=0); L.poser('buste',9.6,.0,1.12,110,rx=78)   # le deuxième buste est tombé
    L.poser('blocs',10.3,0,1.05,40,.8); L.poser('blocs',9.9,.55,1.8,10,.7)
    for x,z,a,e in ((19.1,1.15,80,.8),(1.1,1.1,0,.9),(27.6,1.15,33,.7)): L.poser('blocs',x,0,z,a,e)
    L.poser('cairn',13.9,0,1.15,184,.9)
    for x in (6.1,13.6,21.4,28.4): [L.poser('chaine longue',x,3.0+1.42*k,.9,40*x) for k in range(3)]
    L.poser('caisses',26.8,0,1.02,196); L.poser('baril',28.2,0,1.05,20); L.poser('baril',28.95,0,1.12,70,.9); L.poser('jarres',3.4,0,1.15,170,.8)
    L.poser('bouclier',14.6,.05,1.36,188,rx=-12)
    # lumières : 0 torches du début, 2 torches du bout, 1 le froid qui tombe d'on ne sait où
    for x,f in ((2.4,0),(7.4,0),(12.4,0),(15.6,0),(20.4,0),(25.4,2)): L.torche(x,2.15,1.16,1,150,f)
    L.lampe(1,9,3.4,-.2,16,3,forme='AREA',l2=18,vers=(9,0,0)); L.lampe(1,24,3.4,-.2,12,3,forme='AREA',l2=12,vers=(24,0,0))
    L.taille={'':2048,'proche':512,'coupe':128}; L.points=dict(porte=X); return L
KF='/home/claude/depot/assets/La fresque des héros/'; KS='/home/claude/depot/assets/Sous-sols de Chad City/'
PI=math.pi
def poutre(L,x,z0,z1,y,l=.26,h=.32,mat='bois médiéval',**k): L.boite(x-l/2,x+l/2,y-h,y,z0,z1,mat,'aAbc',**k)
def armes_modeles(L):
    for i in range(8): L.modele(f'lance {i}',L3+f'lances/{i:03d}.glb',h=2.25,rot=(PI/2,0,0))
    for i in (1,2,3,4,5,7,8): L.modele(f'marteau {i}',L3+f'marteaux/{i:03d}.glb',h=1.12)
    L.modele('estoc',PH+'estoc ancien.glb'); L.modele('bouclier',PH+'bouclier normand.glb',h=1.05); L.modele('masse',PH+'masse ornée.glb'); L.modele('marteau orne',PH+'marteau de guerre orné.glb'); L.modele('hache bois',PH+'hache de bois.glb'); L.modele('dague',PH+'dague ornée.glb')
def ratelier(L,x,z,l=2.6,ry=0,contenu=(0,1,2,3,4)):   # contre le mur du fond
    L.boite(x-l/2,x+l/2,.0,.16,z-.34,z,'planches','aAcB'); L.boite(x-l/2,x+l/2,1.25,1.35,z-.20,z-.08,'planches','aAcBb')
    for s in (-1,1): L.boite(x+s*(l/2-.05)-.05,x+s*(l/2-.05)+.05,.16,1.55,z-.16,z-.04,'planches','aAcB')
    n=len(contenu)
    for i,c in enumerate(contenu): L.poser(c,x-l/2+.3+(l-.6)*i/max(1,n-1),.16,z-.20,L.r.uniform(0,360) if 'lance' in c else L.r.uniform(-20,20),1,rx=-5)
def armes():
    L=Lieu('armes',5,sondes=dict(x0=0,nx=21,dx=1,y0=.5,ny=2,dy=1.2,z0=-.6,nz=2,dz=1.2)); X=20; H=5.9; F=3.6; r=L.r; armes_modeles(L)
    L.sol(0,X,-1.6,F,'dalles',dens=1.4)
    N=[(3.3,1.5,.35,2.9,'plein'),(10,2.2,.0,3.5,'plein'),(16.7,1.5,.35,2.9,'plein')]; L.mur(0,X,0,H,F,'mur',-1,trous=N,prof=.7)
    for (x,l,a,b,g) in N: L.plan((x+l/2+.1,a-.02,F+.7),(-l-.2,0,0),(0,b-a+.1,0),'pierre',teinte=(.7,.72,.8))
    L.mur(0,X,0,H,-1.6,'mur',1,dens=.4,groupe='proche'); L.plafond(0,X,-1.6,F,'planches',H,teinte=(.6,.5,.42),dens=.7)
    for x in [1.2+2.2*i for i in range(9)]: poutre(L,x,-1.6,F,H,teinte=(.7,.6,.5))
    L.boite(0,X,H-.62,H-.32,F-.34,F,'bois médiéval','bc',teinte=(.7,.6,.5)); L.corniche(0,X,.36,F,'pierre',e=.7)
    for x in (.35,6.6,13.4,19.65): pilastre(L,x,F,H-.6,l=.7,p=.34)
    # murs de bout : une arcade pour entrer, une herse pour sortir (dessinée en jeu)
    for x,s in ((0,1),(X,-1)):
        for (y0,y1,z0,z1) in ((3.1,H,-1.6,F),(0,3.1,1.35,F),(0,3.1,-1.6,-1.35)):
            if s>0: L.plan((x,y0,z1),(0,0,z0-z1),(0,y1-y0,0),'pierre',teinte=(.75,.77,.85),groupe='proche')
            else: L.plan((x,y0,z0),(0,0,z1-z0),(0,y1-y0,0),'pierre',teinte=(.75,.77,.85),groupe='proche')
    jonction(L,0,F); jonction(L,X,F); front(L,0,X); debouche(L,0,X); L.mur(0,X,H,HT+.6,F,'mur',-1,dens=.4,teinte=(.6,.62,.7))
    # la grande niche centrale : trophée d'armes et écu
    L.poser('bouclier',10,1.55,F+.55,180,1.15,rx=0)
    for a,c in ((38,'estoc'),(-38,'estoc'),(62,'hache bois'),(-62,'hache bois')): L.poser(c,10+.0,1.05,F+.58,180,1,rz=a) 
    L.boite(9.2,10.8,0,.5,F-.05,F+.65,'pierre','caAB'); L.image('armure grise','/home/claude/b26/img/armure grise.png',h=1.85); L.image('armure bleue','/home/claude/b26/img/armure bleue.png',h=1.85); L.image('armure jaune','/home/claude/b26/img/armure jaune.png',h=1.85); L.image('armure verte','/home/claude/b26/img/armure verte.png',h=1.85)
    L.poser('armure bleue',3.3,.35,F+.32); L.poser('armure verte',16.7,.35,F+.32); L.poser('buste',10,.5,F+.3,180,.9,f=PH+'buste de marbre.glb',h=.7)
    ratelier(L,5.0,F-.02,2.3,contenu=['lance 0','lance 5','lance 2','lance 7','lance 4']); ratelier(L,12.05,F-.02,1.9,contenu=['lance 1','lance 6','lance 3']); ratelier(L,8.0,F-.02,1.9,contenu=['marteau 1','marteau 3','marteau 5','marteau 7']); ratelier(L,15.0,F-.02,1.9,contenu=['lance 5','marteau 2','lance 0','marteau 4'])
    # murs : écus, épées, haches
    L.modele('casque a bec','/home/claude/src/l3d/helmet-with-beaked-visor.glb',h=.34,tri=9000); L.modele('casque nasal','/home/claude/src/l3d/early-medieval-nasal-helmet.glb',h=.42,tri=9000,ote=['Head'])
    L.boite(4.0,6.0,2.62,2.70,F-.34,F,'planches','aAcBb')
    for x,c,a in ((4.35,'casque nasal',200),(5.0,'casque a bec',90),(5.65,'casque nasal',165)): L.poser(c,x,2.70,F-.18,a)
    for x in (8.0,12.0): L.poser('bouclier',x,2.75,F-.06,180,.95)
    for x,a in ((14.6,25),(15.4,-25)): L.poser('estoc',x,2.6,F-.06,180,1,rz=a)
    L.modele('bannieres',ARK%36,h=1.6); L.modele('coffret',L3+'putnia-box.glb',h=.8,tri=9000); L.modele('coffre psx',L3+'psx-wooden-drawer-chest.glb',h=.62); ark(L,'caisses',45,h=.8); ark(L,'baril',43,h=.9); ark(L,'treuil',88,h=.8); ark(L,'candelabre',61,h=.62); ark(L,'lanterne',26,h=.46); ark(L,'chaine longue',85,h=1.7); ark(L,'blocs',18,h=.42)
    L.modele('enclume caisse',PH+'caisse ferrée.glb',h=.62); L.modele('tabouret',PH+'tabouret.glb'); L.modele('lustre',PH+'grand lustre.glb',h=1.25); L.modele('brasero',PH+'brasero de pierre.glb',h=.8)
    L.poser('coffret',1.7,0,2.9,20); L.poser('enclume caisse',2.5,0,2.3,-15); L.poser('caisses',18.2,0,2.7,190); L.poser('baril',18.9,0,2.5,40); L.poser('baril',17.7,0,3.1,0,.9); L.poser('coffre psx',13.4,0,2.75,186)
    L.poser('candelabre',13.35,.62,2.7,60); L.poser('tabouret',7.1,0,2.4,30); L.poser('dague',7.1,.52,2.4,60,1,rz=90); L.poser('treuil',2.6,0,3.15,180)
    for x in (4,16): L.poser('chaine longue',x+.4,3.1,1.6,r.uniform(0,90))
    # armes tombées
    L.poser('lance 3',9.0,.04,1.7,24,1,rx=90); L.poser('estoc',14.4,.05,1.5,70,1,rz=90); L.poser('bouclier',16.2,.06,1.75,40,.9,rx=84); L.poser('marteau 8',6.2,.06,1.9,120,1,rx=90) 
    # deux socles, pour les armures qui s'éveilleront
    for x in (8.2,14.2): L.boite(x-.62,x+.62,0,.14,.7,1.9,'pierre','aAcB'); L.boite(x-.5,x+.5,.14,.24,.82,1.78,'pierre','aAcB')
    for x in (6.6,13.4): L.torche(x,2.55,F-.42,1,230,0)
    L.poser('lustre',10,H-1.55,1.2,0); 
    for dx,dz in ((.35,.2),(-.35,-.2),(.1,-.4),(-.15,.4)): L.flamme(10+dx,H-1.05,1.2+dz,.13,14,0)
    for d in ((.1,0),(-.1,.03),(0,-.05)): L.flamme(13.35+d[0],1.27,2.7+d[1],.11,3,0)
    L.lampe(1,10,4.7,.5,60,3,forme='AREA',l2=18,vers=(10,0,1)); L.taille={'':2048,'proche':256,'coupe':128}; return L
