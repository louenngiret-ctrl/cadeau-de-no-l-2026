from lieux2 import *
def creneaux(L,x0,x1,z,y=0,h1=1.05,h2=1.95,ep=.5,pas=1.75,plein=1.05,mat='mur en ardoises',**k):
    """Parapet du côté de la ville : muret, merlons, tablette ; renvoie le centre des créneaux (les vides)"""
    L.boite(x0,x1,y,y+h1,z,z+ep,mat,'cCB',**k); V=[]; x=x0+.1
    while x+plein<x1:
        L.boite(x,x+plein,y+h1,y+h2,z,z+ep,mat,'aAcC',**k); L.boite(x-.06,x+plein+.06,y+h2,y+h2+.12,z-.07,z+ep+.07,'pierre','aAcCBb',**k); V.append(x+plein+(pas-plein)/2); x+=pas
    return V
def remparts():
    L=Lieu('remparts',21,sondes=dict(x0=-5,nx=24,dx=2,y0=.5,ny=2,dy=1.2,z0=-.1,nz=1,dz=1)); r=L.r; X0,X1=-6,42; F=1.5; A,B2=4.6,31.4
    L.sol(X0,X1,-1.55,F,'dalles de pierre',dens=1.2)
    V=creneaux(L,A,B2,F,dens=1.1); L.points['creneaux']=V
    # les deux tours : l'ascenseur à l'arrivée, la porte de bois au bout
    for x0,x1,xc,g,lt,ht in ((X0,A,1.6,'ogive',1.6,2.7),(B2,X1,34.6,'plein',1.7,2.7)):
        L.mur(x0,x1,0,11,F,'mur en ardoises',-1,trous=[(xc,lt,0,ht,g)],prof=.7,mb='pierre',dens=.8); s=x1 if x0==X0 else x0
        if x0==X0: L.plan((x1,0,F+6),(0,0,-6),(0,11,0),'mur en ardoises',dens=.5); L.boite(x1-.7,x1+.12,0,11,F-.18,F+.1,'pierre','aAc',dens=.6)
        else: L.plan((x0,0,F),(0,0,6),(0,11,0),'mur en ardoises',dens=.5); L.boite(x0-.12,x0+.7,0,11,F-.18,F+.1,'pierre','aAc',dens=.6)
        L.corniche(x0,x1,8.7,F,'pierre',e=1.5,dens=.6); creneaux(L,x0,x1,F-.35,y=8.7,h1=.7,h2=1.5,dens=.5)
        for i in range(2):
            xx=xc+(-2.6 if x0!=X0 else -4.2)+i*5.2
            if x0<xx-.4 and xx+.4<x1: L.boite(xx-.09,xx+.09,4.6,6.2,F-.02,F,'ardoises de toit','c',teinte=(.05,.05,.07)); L.boite(xx-.22,xx+.22,4.42,4.56,F-.10,F,'pierre','aAcBb'); L.boite(xx-.22,xx-.12,4.56,6.3,F-.05,F,'pierre','aAcB'); L.boite(xx+.12,xx+.22,4.56,6.3,F-.05,F,'pierre','aAcB')
    # la porte de l'ascenseur : porche de pierre, deux vantaux laqués de bleu nuit et ferrés d'or, le croissant du royaume se referme au milieu ; derrière, le palier de l'ascenseur, éclairé
    import portes as PO; LAQ=(.42,.62,1.75); OR_=(1.15,1.0,.72)
    PO.porche(L,1.6,F,1.6,2.7,'ogive',n=13,w=.32); PO.interieur(L,1.6,F,1.6,2.7,'planches','planches',tm=(1.0,.78,.58),ts=(.8,.62,.48))
    for s_ in (-1,1):
        x0,x1=(1.602,2.42) if s_>0 else (.78,1.598); g_='vantail '+('g' if s_>0 else 'd'); PO.vantail(L,x0,x1,.01,3.1,F+.34,g_,bois=LAQ,fer='dorure',tf=OR_,bandes=(.18,.62,2.02),mat='bois médiéval')
        for a,b in ((x0,x0+.03),(x1-.03,x1)): L.boite(a,b,.01,3.1,F+.325,F+.345,'dorure','aAc',teinte=OR_,groupe=g_)
    PO.croissant(L,1.6,1.36,F+.318,.34,('vantail d','vantail g'))
    for y in (.95,1.9): L.boite(.62,2.58,y,y+.05,F+3.06,F+3.09,'dorure','cbB',teinte=OR_)
    PO.croissant(L,1.6,1.35,F+3.05,.26); ark(L,'lanterne',26,h=.46); [L.poser('lanterne',1.6+s_*.62,2.02,F+2.75,0) for s_ in (-1,1)]; [L.boite(1.6+s_*.62-.09,1.6+s_*.62+.09,1.97,2.02,F+2.6,F+3.09,'dorure','aAcbB',teinte=OR_) for s_ in (-1,1)]; [L.flamme(1.6+s_*.62,2.17,F+2.75,.13,34,0,'lanterne') for s_ in (-1,1)]; L.lampe(0,1.6,2.9,F+1.8,45,.3)
    # la porte des cuisines : porche rond, deux battants de chêne ferrés avec un guichet ; la chaleur des fourneaux passe à travers les barreaux et sous la porte
    PO.porche(L,34.6,F,1.7,2.7,'plein',n=11,w=.36); PO.interieur(L,34.6,F,1.7,2.7,'brique noircie','tomettes',tm=(1.5,1.25,1.05),ts=(1.2,1.1,1.0))
    for s_ in (-1,1):
        x0,x1=(34.603,35.47) if s_>0 else (33.73,34.597); g_='battant '+('g' if s_>0 else 'd'); xm=(x0+x1)/2; PO.vantail(L,x0,x1,.03,3.0,F+.30,g_,bois=(1.15,.84,.60),bandes=(.34,1.12,2.12),fenetre=(xm-.15,xm+.15,1.52,1.90),anneau=(34.6+s_*.13,1.18)); L.points['gond '+('g' if s_>0 else 'd')]=[34.6+s_*.87,0,F+.33]
    L.lampe(0,34.6,1.2,F+1.9,46,.45); L.lampe(0,34.6,.35,F+1.5,16,.3)
    L.boite(33.9,35.3,1.45,1.50,F+2.75,F+3.09,'planches','cbB',teinte=(.9,.7,.5)); ark(L,'jarres',31,h=.42) if False else 0
    ark(L,'baril',43,h=.9); L.poser('baril',34.05,0,F+2.6,20); L.poser('baril',35.15,0,F+2.65,80,.9)
    # la face du mur, sous nos pieds : contreforts, arcs aveugles, meurtrières
    P=-1.55; ar=[(x,3.0,-6.4,-1.3,'plein') for x in [X0+3+4.0*i for i in range(12)] if x+1.6<X1]; L.mur(X0,X1,-9,-.32,P,'mur en ardoises',-1,trous=ar,prof=.45,dens=.7); L.boite(X0,X1,-.32,0,P-.16,P,'pierre','cbB',dens=.7); L.boite(X0,X1,-.5,-.32,P-.08,P,'pierre','cb',dens=.6)
    for x,*_ in ar: L.plan((x+1.55,-6.5,P+.45),(-3.1,0,0),(0,5.4,0),'mur',teinte=(.8,.8,.88),dens=.5); L.boite(x-.10,x+.10,-4.6,-3.1,P+.40,P+.45,'ardoises de toit','c',teinte=(.04,.04,.06))
    for x in [X0+1+4.0*i for i in range(12)]: L.boite(x-.35,x+.35,-9,-1.6,P-.42,P,'pierre','aAc',dens=.5); L.surf(lambda u,v,x=x:(x+.35-.7*u,-1.6+.5*v,P-.42+.42*v),.7,.65,'pierre')
    # ce qu'on trouve sur le chemin de ronde
    L.modele('canon',PH+'canon.glb',ote=['(?i)ico']); L.modele('reine',PH+'statue de reine.glb',h=2.1); L.modele('cheval',PH+'statue de cheval.glb',h=1.4); L.modele('lunette',L3+'comet-seeker.glb',h=1.55,tri=14000); L.modele('brasero',PH+'brasero de pierre.glb',l=.95); L.modele('caisse ferree',PH+'caisse ferrée.glb',h=.6); 0
    ark(L,'baril',43,h=.9); ark(L,'caisses',45,h=.8); ark(L,'blocs',18,h=.42); ark(L,'cairn',8,h=1.0); ark(L,'roue',84,h=1.1); ark(L,'treuil',88,h=1.0); ark(L,'colonne',5,h=2.6); ark(L,'chaine longue',85,h=1.5)
    for i in range(8): L.modele(f'lance {i}',L3+f'lances/{i:03d}.glb',h=2.25,rot=(PI/2,0,0))
    c=min(V,key=lambda v:abs(v-20.5)); L.points['canon']=c; kc=L.cache['canon']['taille']; print('canon',kc,'lunette',L.cache['lunette']['taille']); L.poser('canon',c,.0,.62,90 if kc[0]<kc[1] else 0,1.0 if max(kc)<2 else 2.0/max(kc))
    c=min(V,key=lambda v:abs(v-12.6)); L.points['lunette']=c; L.poser('lunette',c,0,1.0,180)
    # la grande statue de la reine, sur un bastion au milieu du chemin
    L.boite(15.3,17.5,0,.55,.35,1.5,'pierre','aAcB'); L.boite(15.45,17.35,.55,.72,.45,1.5,'marbre','aAcB',teinte=(.7,.7,.75)); L.poser('reine',16.4,.72,1.0,180); L.poser('cheval',26.2,.62,1.1,200); L.boite(25.5,26.9,0,.62,.5,1.5,'pierre','aAcB')
    L.poser('baril',6.0,0,.95,0); L.poser('baril',6.75,0,1.12,60,.9); L.poser('caisses',8.0,0,1.05,190); L.poser('caisse ferree',25.0,0,1.1,170); L.poser('treuil',28.6,0,1.05,180); L.poser('cairn',9.7,0,1.05,190,.9); L.poser('blocs',30.4,0,1.15,80,.8); L.poser('roue',29.9,0,1.25,186,.8)
    for i,x in enumerate((7.1,7.35,7.6)): L.poser(f'lance {i}',x,0,1.36,40*i,1,rx=-6)
    # mâts des bannières (l'étoffe est animée en jeu)
    M=[5.35,11.3,14.6,18.4,23.4,27.9]; L.points['mats']=M
    for x in M: L.tour([(.055,0),(.045,4.6)],x,1.28,'bois médiéval',seg=8); L.tour([(.0,4.72),(.09,4.66),(.05,4.58)],x,1.28,'dorure',seg=8,teinte=(1,.96,.90)); L.boite(x-.62,x+.62,4.28,4.33,1.25,1.31,'bois médiéval','aAcbB')
    for x in (10.6,24.9): L.poser('brasero',x,.62,.98,30); L.colonne(x,.98,.22,0,.62,'pierre',seg=10); L.flamme(x,.80,.98,.62,70,0,'brasero')
    L.torche(3.55,2.4,F-.34,1,110,0); L.torche(32.7,2.4,F-.34,1,110,0); L.torche(-.35,2.4,F-.34,1,90,0)
    # la potence où pend la cage de l'artefact (la cage et sa chaîne vivent en jeu)
    xp=20.75; L.boite(xp-.09,xp+.09,0,4.1,1.22,1.40,'bois médiéval','aAcCB'); L.boite(xp-.07,xp+1.75,3.86,4.02,1.23,1.39,'bois médiéval','aAcCbB'); L.surf(lambda u,v:(xp+.08+.75*u-.06*(v-.5),3.05+.82*u+.10*(v-.5),1.27),1.1,.12,'bois médiéval'); L.boite(xp+1.50,xp+1.62,3.70,3.88,1.25,1.37,'métal rouillé','aAcCb',teinte=(.7,.65,.6)); L.points['potence']=[xp+1.56,3.70,1.05]
    # soleil bas derrière la ville (famille 2), ciel (famille 1)
    L.ciel(.34); L.lampe(2,-60,20,-15,5.2,forme='SUN',vers=(0,0,0),ang=1.4); L.taille={'':2048,'vantail g':256,'vantail d':256,'battant g':256,'battant d':256}; L.points.update(tours=[A,B2],fond=F); return L
def etagere(L,x,z,l=2.2,ys=(.45,1.05,1.65,2.2),p=.42,mat='planches',t=(.75,.62,.5)):
    for s in (-1,1): L.boite(x+s*(l/2-.05)-.05,x+s*(l/2-.05)+.05,0,ys[-1]+.35,z-p,z-.02,mat,'aAcB',teinte=t)
    for y in ys: L.boite(x-l/2,x+l/2,y-.045,y,z-p,z-.02,mat,'cbB',teinte=t)
    return ys
def sac(L,x,z,e=1,k=0):   # un sac de farine affaissé
    r=alea(int(x*77)+k); a=r.uniform(0,6); L.surf(lambda u,v:(x+math.cos(-u*2*PI)*e*(.27+.05*math.sin(3*u*2*PI+a))*(1.06-.35*v**3 if v<.86 else (1-v)*3.4+.17)*(1+.10*math.sin(9*v+a)),e*(.62*v+.03*math.sin(u*2*PI*2+a)*v),z+math.sin(-u*2*PI)*e*.22*(1.06-.35*v**3 if v<.86 else (1-v)*3.4+.17)),1.6*e,.75*e,'jacquard à fleurs',nu=18,nv=12,teinte=(2.1,1.9,1.55))
def reserve():
    L=Lieu('reserve',31,sondes=dict(x0=0,nx=20,dx=1,y0=.5,ny=2,dy=1.2,z0=-.1,nz=1,dz=1)); r=L.r; X=19; A=6.0; H=4.5; F=2.5; Q='mur médiéval'
    grand_couloir(L,0,A,x_pil=[.7,3.2],mur=Q,sol='pavés',t=(.80,.78,.77)); jonction(L,A,F); jonction(L,-.35,1.5,z=.7); L.mur(-7,-.3,0,HT,1.4,Q,-1,dens=.3,teinte=(.35,.34,.36)); front(L,-7,0); L.sol(-7,0,-1.6,1.4,'pavés',dens=.4)
    L.sol(A,X,-1.6,F,'pavés',dens=1.4); L.mur(A,X,0,H,F,Q,-1,trous=[(12.55,1.1,1.55,2.7,'plein')],prof=.7,teinte=(.92,.88,.84)); L.mur(A,X,0,H,-1.6,Q,1,dens=.4,groupe='proche'); L.plafond(A,X,-1.6,F,'planches',H,teinte=(.62,.52,.44),dens=.7); L.plan((14.2,.9,F+1.6),(-3.3,0,0),(0,2.6,0),'marbre',teinte=(.30,.42,.80),dens=.3); L.lampe(1,12.55,2.2,F+1.0,60,1.0,forme='AREA',l2=1.0,vers=(12.55,2.0,F+3))
    for i in range(7): poutre(L,A+.9+1.95*i,-1.6,F,H,teinte=(.7,.6,.5))
    for x,s in ((A,1),(X,-1)):
        for (y0,y1,z0,z1) in ((2.9,H,-1.6,F),(0,2.9,1.5,F)):
            if s>0: L.plan((x,y0,z1),(0,0,z0-z1),(0,y1-y0,0),'pierre',teinte=(.8,.78,.78),groupe='proche')
            else: L.plan((x,y0,z0),(0,0,z1-z0),(0,y1-y0,0),'pierre',teinte=(.8,.78,.78),groupe='proche')
    front(L,A,X); debouche(L,A,X); jonction(L,X,4.1); L.mur(A,X,H,HT,F,Q,-1,dens=.4,teinte=(.5,.48,.48))
    L.boite(12.05,13.05,1.5,1.56,F-.12,F+.7,'pierre','cBb'); L.image('fenetre verriere',IM+'fenetre soir.png',h=1.2) if os.path.exists(IM+'fenetre soir.png') else None
    # étagères et leurs trésors
    ark(L,'fioles a',10,h=.30); ark(L,'fioles b',13,h=.30); ark(L,'fioles c',14,h=.28); ark(L,'jarres',59,h=.62); ark(L,'meuble vivres',57,h=1.75,teinte=(3,2.6,2.2)); ark(L,'meuble vivres 2',58,h=1.75,teinte=(3,2.6,2.2)); ark(L,'baril',43,h=.9); ark(L,'barils',44,h=1.35); ark(L,'caisses',45,h=.8); ark(L,'bougie',35,h=.22); ark(L,'lanterne',26,h=.42)
    for n,f,h in (('gres','pot de grès',.24),('laitier','bidon à lait',.62),('panier','panier en osier',.18),('grand panier','grand panier',.55),('oignon','oignon',.09),('patate','patate douce',.075),('vivres','caisse de vivres',.36),('vase','vase de céramique',.42),('pichet','pichet à fleurs',.24),('bol','bol de bois',.09),('marmite','marmite de laiton',.17),('seau','seau de bois',.42),('balai','balai',1.45),('tonneau vin','tonneau de vin',.95),('bananes','bananes',.16)): L.modele(n,PH+f+'.glb',h=h)
    L.modele('casier vin',L3+'wine-barrels-with-shelf.glb',h=1.7,tri=14000); L.modele('biere',L3+'beer_bottle_box_-_low_poly.glb',h=.36,tri=5000)
    vit=[('gres',1),('fioles a',1),('fioles b',1),('fioles c',1),('jarres',.55),('gres',.8),('pichet',1),('bol',1.2),('vase',.7),('panier',1.0)]
    for i,(x,l) in enumerate(((7.6,2.3),(10.35,2.3),(16.2,2.5))):
        ys=etagere(L,x,F-.02,l)
        for j,y in enumerate(ys):
            xx=x-l/2+.24
            while xx<x+l/2-.2:
                n,e=r.choice(vit); w=L.cache[n]['taille'][0]*e; 
                if j<3 and n=='vase' and i==0: n,e='gres',1
                if xx+w/2>x+l/2-.1: break
                L.poser(n,xx+w/2-.08,y,F-.26,r.uniform(150,210),e); xx+=w+r.uniform(.03,.16)
        for k in range(3): L.poser('oignon',x-l/2+.4+.12*k,ys[0],F-.36,40*k)
    L.poser('casier vin',13.9,0,2.05,180); L.poser('baril',4.15,0,1.0,0); L.poser('baril',4.85,0,.95,50,.9); L.poser('caisse',5.05,0,.35,20) if 'caisse' in L.cache else None
    for x,z,e in ((8.9,1.8,1),(9.35,2.0,.92),(9.1,1.55,.8),(17.7,1.9,1),(18.1,2.05,.9)): sac(L,x,z,e)
    L.poser('barils',11.95,0,1.95,190,.8); L.poser('laitier',6.55,0,2.0,30); L.poser('grand panier',12.75,0,1.95,200); L.poser('caisses',15.0,0,1.75,176,.8) if False else None; L.poser('vivres',18.4,0,1.35,160); L.poser('seau',1.7,0,1.15,0); L.poser('balai',2.05,.0,1.33,170,1,rx=-9); L.poser('baril',2.5,0,1.12,20); L.poser('biere',12.6,1.56,F-.02,190)
    for i in range(9): L.poser('patate',9.9+.13*(i%4)+r.uniform(-.03,.03),.03,1.5+.12*(i//4),r.uniform(0,360))
    # suspendus aux poutres : jambons de papier, aulx, herbes
    ark(L,'chaine',33,h=.7); L.modele('crochets',L3+'cuisine/013.glb',l=1.5)
    for x in (8.85,14.7): [L.poser('chaine',x,H-1.0-.62*k,.9,20) for k in range(2)]
    L.torche(3.2,2.15,1.16,1,120,0); L.poser('lanterne',10.8,2.55,.95,20); L.lampe(0,10.8,2.55,.75,130,.08); [L.poser('chaine',10.8,2.9+.62*k,.95,0) for k in range(3)]; L.feux.append(dict(x=10.8,y=2.62,z=.95,t=.10,mz=0,f=0,w=0,nom='lanterne')); L.poser('lanterne',16.9,2.55,.95,60); [L.poser('chaine',16.9,2.9+.62*k,.95,0) for k in range(3)]; L.lampe(0,16.9,2.55,.75,130,.08); L.feux.append(dict(x=16.9,y=2.62,z=.95,t=.10,mz=0,f=0,w=0,nom='lanterne'))
    # le soir entre par la petite fenêtre
    L.lampe(1,12.55,3.0,F+2.6,190,.9,forme='AREA',l2=.9,vers=(12.2,.6,0)); L.lampe(1,12.5,H-.1,.4,20,2,forme='AREA',l2=8,vers=(12.5,0,.4)); L.plan((13.2,1.4,F+.72),(-1.3,0,0),(0,1.4,0),'ardoises de toit',teinte=(.02,.02,.03)) if False else None
    L.points.update(fenetre=[12.55,2.1,F+.6],fond=F); L.taille={'':2048,'proche':256,'coupe':128}; return L
def foyer(L,xc,l,h,F,prof=1.5,mant=True,mat='brique noircie'):
    """Intérieur d'une cheminée : le trou est percé par mur() ; ici le fond, les côtés, le linteau et le manteau"""
    z0,z1=F+.5,F+.5+prof; su=(.42,.36,.34); L.sol(xc-l/2-.2,xc+l/2+.2,F-.35,z1,'pavés',y=.10,teinte=su); L.boite(xc-l/2-.45,xc+l/2+.45,0,.10,F-.6,F,'pierre','aAcB'); L.plan((xc+l/2+.2,.1,z1),(-l-.4,0,0),(0,h+.6,0),mat,teinte=su); L.plan((xc-l/2-.2,.1,z1),(0,0,z0-z1),(0,h+.6,0),mat,teinte=su); L.plan((xc+l/2+.2,.1,z0),(0,0,z1-z0),(0,h+.6,0),mat,teinte=su); L.plafond(xc-l/2-.2,xc+l/2+.2,z0,z1,mat,h+.7,teinte=(.3,.3,.3))
def cuisine():
    L=Lieu('cuisine',37,sondes=dict(x0=0,nx=23,dx=1,y0=.5,ny=2,dy=1.2,z0=-.1,nz=2,dz=2)); r=L.r; X=22; H=5.6; F=4.1; Q='brique du château'
    FY=[(4.3,1.9,1.75),(11.0,3.7,2.5),(17.7,1.9,1.75)]; L.points['foyers']=[f[0] for f in FY]
    L.sol(0,X,-1.6,F,'tomettes',dens=1.4); L.mur(0,X,0,H,F,Q,-1,trous=[(x,l,.1,h,'plein') for x,l,h in FY],prof=.5,mb='brique noircie',teinte=(1.35,1.28,1.2)); jonction(L,X,F); jonction(L,0,4.1,dup=1); front(L,0,X); debouche(L,0,X,w=1.6); L.mur(0,X,H,HT,F,Q,-1,dens=.4); L.mur(0,X,0,H,-1.6,Q,1,dens=.4,groupe='proche'); L.plafond(0,X,-1.6,F,'planches',H,teinte=(.55,.46,.38),dens=.6)
    for i in range(10): poutre(L,1.1+2.2*i,-1.6,F,H,teinte=(.62,.52,.42),l=.3,h=.36)
    for x,l,h in FY: foyer(L,x,l,h,F)
    # la hotte du grand foyer, et son manteau de pierre
    xc=11.0; L.boite(8.55,13.45,2.92,3.16,F-.95,F,'pierre','aAcbB'); L.boite(8.7,13.3,2.72,2.92,F-.8,F,'pierre','aAcb')
    for s in (-1,1): L.boite(xc+s*2.2-.24,xc+s*2.2+.24,0,2.72,F-.62,F,'pierre','aAc')
    L.surf(lambda u,v:(13.25-4.5*u+(u-.5)*2*1.25*v,3.16+(H-3.16)*v,F-.85+.75*v),4.4,2.5,Q,nv=4)
    for s in (-1,1): L.surf(lambda u,v,s=s:(xc+s*(2.25-1.25*v),3.16+(H-3.16)*v,(F-.85+.75*v)+(F-(F-.85+.75*v))*(1-u if s>0 else u)),.6,2.5,Q,nv=4)
    for x in (4.3,17.7): L.boite(x-1.35,x+1.35,2.02,2.2,F-.5,F,'pierre','aAcbB'); [L.boite(x+s*1.12-.16,x+s*1.12+.16,0,2.02,F-.34,F,'pierre','aAc') for s in (-1,1)]
    for x,s in ((0,1),(X,-1)):
        for (y0,y1,z0,z1) in ((3.0,H,-1.6,F),(0,3.0,1.5,F)):
            if s>0: L.plan((x,y0,z1),(0,0,z0-z1),(0,y1-y0,0),Q,teinte=(.9,.9,.9),groupe='proche')
            else: L.plan((x,y0,z0),(0,0,z1-z0),(0,y1-y0,0),Q,teinte=(.9,.9,.9),groupe='proche')
    # ustensiles et cuivres
    for i,n in ((1,.55),(2,.26),(4,.32),(5,.3),(6,.3),(10,.11),(11,.26),(15,.05),(20,.12),(24,.10),(16,.036),(19,.036),(23,.024),(14,.027),(18,.027),(21,.027),(8,.5)): L.modele(f'u{i:02d}',L3+f'cuisine/{i:03d}.glb',h=n) 
    L.modele('crochets',L3+'cuisine/013.glb',l=1.7); L.modele('torchons',L3+'cuisine/025.glb',h=.5); L.modele('torchon 2',L3+'cuisine/026.glb',h=.5); L.modele('grille pain',L3+'cuisine/007.glb',l=.34)
    for n,f,h in (('casserole','casserole de laiton',.24),('poele','poêle de laiton',-.52),('marmite','marmite de laiton',.18),('gres','pot de grès',.26),('vase','vase de céramique',.42),('pichet','pichet à fleurs',.26),('bol','bol de bois',.09),('seau','seau de bois',.42),('panier','panier en osier',.2),('oignon','oignon',.09),('gateau','gâteau',.12),('planche dec','planche à découper',-.5),('gobelets','gobelets de laiton',.17),('plat','plat de bois sculpté',-.36),('grand panier','grand panier',.55),('table','grande table',.86),('tabouret','tabouret',.5),('couteau','couteau',.28),('bananes','bananes',.16)): L.modele(n,PH+f+'.glb',**(dict(h=h) if h>0 else dict(l=-h)))
    L.modele('chaudron',L3+'medieval-cauldron.glb',h=.95,tri=12000); L.modele('broche',L3+'medieval_kitchen.glb',h=1.5,tri=16000); L.modele('banquet',L3+'banquet/000.glb',h=1.25,tri=26000); ark(L,'chaine longue',85,h=1.5); L.modele('meuble vivres','/home/claude/src/ph/chambre/GothicCommode_01/1k/GothicCommode_01_1k.gltf',h=1.25,teinte=(1.9,1.6,1.4)); L.modele('meuble vivres 2','/home/claude/src/ph/chambre/GothicCommode_01/1k/GothicCommode_01_1k.gltf',h=1.25,teinte=(1.9,1.6,1.4)); ark(L,'baril',43,h=.9); ark(L,'fioles a',10,h=.30); ark(L,'fioles b',13,h=.30); ark(L,'lanterne',26,h=.42); ark(L,'caisses',45,h=.8); ark(L,'candelabre',61,h=.55)
    for k in ('chaudron','broche','banquet','meuble vivres','poele','u01','crochets','u08'): print(k,[round(v,2) for v in L.cache[k]['taille']])
    L.poser('chaudron',11.0,.62,F+1.0,180,.95); L.poser('chaine longue',11.0,1.55,F+1.0,40)
    for x in (4.3,17.7): L.poser('marmite',x,.62,F+.95,30,1.6); L.poser('chaine longue',x,1.0,F+.95,90)
    # grandes tables de travail
    L.boite(6.35,8.35,.80,.90,1.85,2.75,'bois médiéval','aAcbB',teinte=(.9,.8,.7)); L.boite(14.0,16.0,.80,.90,1.85,2.75,'bois médiéval','aAcbB',teinte=(.9,.8,.7))
    for x0 in (6.35,14.0):
        for dx,dz in ((.08,.08),(1.8,.08),(.08,.72),(1.8,.72)): L.boite(x0+dx,x0+dx+.12,0,.8,1.85+dz,1.97+dz,'bois médiéval','aAcC',teinte=(.8,.7,.6))
        L.boite(x0+.1,x0+1.9,.24,.30,1.95,2.65,'bois médiéval','aAcB',teinte=(.8,.7,.6))
    for n,x,z,a,e,y in (('planche dec',6.8,2.2,10,1,.9),('u23',6.9,2.15,60,1,.93),('gres',7.35,2.45,0,1,.9),('u10',7.8,2.3,140,1.2,.9),('bol',8.1,2.1,0,1.4,.9),('oignon',7.15,2.05,0,1,.9),('oignon',7.22,2.2,80,.9,.9),('pichet',6.5,2.5,200,1,.9),('casserole',14.35,2.4,20,1,.9),('grille pain',15.0,2.3,200,1,.9),('gateau',15.55,2.25,0,1,.9),('gobelets',14.75,2.55,0,1,.9),('marmite',6.9,2.3,0,1.3,.3),('vase',7.7,2.3,0,.9,.3),('panier',14.5,2.3,20,1.2,.3),('casserole',15.4,2.3,100,1.1,.3)): L.poser(n,x,y,z,a,e)
    for x in (7.3,14.9):   # les barres à crochets et les cuivres pendus
        L.boite(x-1.05,x+1.05,3.02,3.08,2.67,2.73,'métal rouillé','aAcbB',teinte=(.6,.6,.62)); [L.poser('chaine longue',x+s*.95,3.08,2.7,0,(1,1.75,1)) for s in (-1,1)]
        for i in range(6):
            xx=x-.88+.35*i; n=['poele','u11','casserole','u24','poele','u14'][(i+int(x))%6]
            if n=='poele': L.poser('poele',xx,2.65,2.7,90 if i%2 else 70,.9,rz=90)
            elif n=='casserole': L.poser('casserole',xx,2.52,2.7,30*i,.8,rx=180)
            else: L.poser(n,xx,2.70,2.7,20*i,1,rx=90)   # couteaux, louches et poêle : pendus par le manche
    L.poser('meuble vivres',1.45,0,3.6,180); L.poser('meuble vivres 2',20.4,0,3.6,180); L.poser('baril',2.35,0,3.2,0); L.poser('grand panier',19.35,0,3.35,30); L.poser('caisses',1.1,0,2.5,170,.7); L.poser('seau',8.9,0,2.9,0); L.poser('tabouret',16.35,0,2.3,0); L.poser('tabouret',8.9,0,1.9,40,1,rz=90) if False else None
    for x,l in ((7.0,1.9),(15.0,1.9)):
        for y in (1.62,): L.boite(x-l/2,x+l/2,y-.05,y,F-.34,F,'planches','aAcbB',teinte=(.8,.68,.55)); [L.poser(n,x-l/2+.2+.27*i,y,F-.17,200-20*i,1) for i,n in enumerate(('gres','fioles a','gres','pichet','fioles b','gres','vase'))]
        for i in range(5): L.poser('plat',x-.8+.4*i,2.0,F-.06,180,.8,rx=78)
    L.poser('torchons',9.6-1.15,1.9,F-.72,180) if False else None
    L.modele('canard','/home/claude/src/ph/chambre/rubber_duck_toy/1k/rubber_duck_toy_1k.gltf',h=.17); L.poser('canard',4.35,.84,F+.95,200)
    L.torche(2.55,2.45,F-.42,1,170,0); L.torche(19.25,2.45,F-.42,1,170,0)
    for x in (7.35,15.0): L.poser('lanterne',x,3.35,1.5,20); [L.poser('chaine longue',x,3.72+1.42*k,1.5,0) for k in range(2)]; L.lampe(0,x,3.40,1.3,190,.10); L.feux.append(dict(x=x,y=3.42,z=1.5,t=.10,mz=0,f=0,w=0,nom='lanterne'))
    # du bois fendu près du grand feu, un billot, des tresses d'oignons, un tonneau de farine
    for i in range(9): L.boite(13.35+.17*(i%4)+.08*(i//4),13.48+.17*(i%4)+.08*(i//4),.02+.14*(i//4),.15+.14*(i//4),2.95,3.55,'bois médiéval','aAcB',teinte=(1.1,.85,.65))
    L.tour([(.34,0),(.34,.52),(0,.52)],9.15,3.1,'bois médiéval',seg=14,teinte=(1.1,.9,.7))
    for x in (8.62,13.38):
        for k in range(8): L.poser('oignon',x+.045*math.sin(k*2.1),1.55+.11*k,F-1.02,50*k,.95)
    L.poser('baril',20.95,0,2.7,40,.95); L.poser('candelabre',15.85,.9,2.5,0)
    for d in ((.1,0),(-.1,.03),(0,-.05)): L.flamme(15.85+d[0],1.44,2.5+d[1],.10,3,0)
    L.poser('lanterne',7.95,.9,2.55,0); L.lampe(0,7.95,1.15,2.45,24,.06)
    # les trois feux (famille 2) : le cuisinier les rallumera
    for x,w in ((4.3,150),(11.0,420),(17.7,150)): L.lampe(2,x,.55,F+.75,w,.35); L.lampe(2,x,.5,F-.1,w*.35,.25); L.feux.append(dict(x=x,y=.35,z=F+.95,t=1.0 if w<200 else 1.7,mz=0,f=2,w=w*1.2,nom='foyer'))
    for x,h in ((4.3,.18),(11.0,.26),(17.7,.18)):
        for i in range(5): a=r.uniform(0,PI); L.tour([(.0,0),(h*.35,0),(h*.32,h*3.2),(0,h*3.2)],x,F+.9,'bois médiéval',seg=7,teinte=(.2,.16,.13)) if False else L.boite(x-h*2.4+h*i,x-h*2.4+h*i+h*.7,.12,.12+h*.7,F+.55,F+1.35,'bois médiéval','aAcB',teinte=(.22,.17,.14))
    # le soir par deux soupiraux
    L.lampe(1,2.2,H-.4,2.4,60,1.2,forme='AREA',l2=1,vers=(3.4,0,1)); L.lampe(1,11,H-.15,.4,46,3,forme='AREA',l2=16,vers=(11,0,.8)); L.points['fond']=F; L.taille={'':2048,'proche':256,'coupe':128}; return L
def escalier():
    """96 marches, trois paliers : on descend vers la gauche, du soir à la nuit"""
    L=Lieu('escalier',41,sondes=dict(x0=-3,nx=28,dx=2,y0=-18,ny=11,dy=2,z0=-.1,nz=1,dz=1)); r=L.r; n=32; dx=.30; dy=.1875; F=2.3; PL=2.6
    S=[]; x=3.0; y=0.; PA=[]; K=[(-3.6,0,3.0,0)]   # morceaux : plat ou volée
    for v in range(3):
        for i in range(n): S.append((x+i*dx,y-i*dy))
        K.append((x,y,x+n*dx,y-n*dy)); x+=n*dx; y-=n*dy
        if v<2: PA.append((x,y)); K.append((x,y,x+PL,y)); x+=PL
    XB,YB=x,y; L.points.update(volees=K,bas=[XB,YB],paliers=PA)
    for (a,b) in S: L.sol(a,a+dx,-1.55,F,'dalles de pierre',y=b-dy); L.plan((a,b-dy,F),(0,0,-F-1.55),(0,dy,0),'pierre',teinte=(.8,.82,.9))
    for (a,b) in S: L.plan((a+dx,b-dy-.62,-1.63),(-dx,0,0),(0,.62,0),'pierre',teinte=(.86,.88,.98),dens=.6); L.plan((a,b-dy,-1.55),(dx,0,0),(0,0,-.08),'dalles de pierre')
    for (a,c_,y_) in [(-3.6,3.0,0)]+[(p,p+PL,q) for p,q in PA]: L.boite(a,c_,y_-.62,y_,-1.63,-1.55,'pierre','cB',teinte=(.86,.88,.98),dens=.7)
    L.sol(-3.6,3.0,-1.55,F,'dalles de pierre'); [L.sol(a,a+PL,-1.55,F,'dalles de pierre',y=b) for a,b in PA]
    # le mur du fond, haut et nu, coupé par de hautes fenêtres qui suivent la descente
    def sol_a(q):
        for (x0,y0,x1,y1) in K:
            if q<=x1: return y0+(y1-y0)*max(0,(q-x0))/(x1-x0)
        return YB
    W=[4.6,9.6,16.8,21.8,29.0,34.0]; L.points['fenetres']=[]; seg=[-3.6,2.2,7.1,13.6,19.3,25.8,31.5,XB]
    for i,(a,b) in enumerate(zip(seg,seg[1:])):
        yb=min(sol_a(a),sol_a(b))-.6; top=sol_a((a+b)/2)+9.5; xw=W[i-1] if i>0 else None; T=[(xw,1.7,sol_a(xw)+1.15,sol_a(xw)+5.4,'ogive')] if xw and a<xw-1 and xw+1<b else []
        L.mur(a,b,yb,top,F,'mur',-1,trous=T,prof=.7,mb='pierre',dens=.55,teinte=(.92,.94,1))
        for t in T: L.points['fenetres'].append([t[0],t[2],t[3]]); L.boite(t[0]-1.1,t[0]+1.1,t[2]-.22,t[2],F-.18,F+.1,'pierre','aAcBb'); [L.boite(t[0]+d-.035,t[0]+d+.035,t[2],t[3]-.25,F+.42,F+.50,'pierre','aAc') for d in (-.28,.28)]; [L.boite(t[0]-.85,t[0]+.85,t[2]+q,t[2]+q+.07,F+.42,F+.50,'pierre','cbB') for q in (1.1,2.2,3.3)]
        pilastre_h(L,a+.01,F,sol_a(a)-.3,top)
    # le garde-corps du fond et la plinthe qui descend
    for (x0,y0,x1,y1) in K:
        m=max(1,int((x1-x0)/.6)); f=lambda u,x0=x0,y0=y0,x1=x1,y1=y1:(x0+(x1-x0)*u,y0+(y1-y0)*u)
        L.surf(lambda u,v,f=f:(f(1-u)[0],f(1-u)[1]+.02+.36*v,F-.06),x1-x0,.36,'pierre',teinte=(.75,.78,.86)); L.surf(lambda u,v,f=f:(f(1-u)[0],f(1-u)[1]+.38,F-.06+.06*v),x1-x0,.08,'pierre')
        # dessous : la masse de pierre, percée d'arcs, qu'on voit en coupe
        L.surf(lambda u,v,f=f:(f(1-u)[0],f(1-u)[1]-7.5+(7.5-.02 if True else 0)*v-(.19 if y0!=y1 else 0)*v,-1.55),x1-x0,7.5,'pierre',teinte=(.62,.64,.74),dens=.35)
    # trois statues : la même reine à trois âges, sur trois paliers
    L.modele('reine',PH+'statue de reine.glb',h=1.0); L.modele('buste',PH+'buste de marbre.glb',h=.6); ark(L,'chaine longue',85,h=1.5); L.modele('vase',PH+'vase de céramique.glb',h=.6)
    ST=[(PA[0][0]+PL/2,PA[0][1],1.05),(PA[1][0]+PL/2,PA[1][1],1.45),(XB+1.6,YB,1.95)]; L.points['statues']=[[a,b,h] for a,b,h in ST]
    for a,b,h in ST:
        L.boite(a-.55,a+.55,b,b+.7,F-1.15,F-.06,'pierre','aAcB'); L.boite(a-.63,a+.63,b+.7,b+.80,F-1.23,F-.06,'pierre','aAcBb'); L.poser('reine',a,b+.80,F-.62,180,h)
        for s in (-1,1): L.flamme(a+s*.85,b+.42,F-.7,.13,9,0,'bougie'); L.tour([(.07,b),(.05,b+.05),(.04,b+.36),(.07,b+.40)],a+s*.85,F-.7,'dorure',seg=8,teinte=(1,.96,.90))
    for (x0,y0,x1,y1) in K: L.lampe(1,(x0+x1)/2,(y0+y1)/2+1.5,-8.5,26*(x1-x0),3,forme='AREA',l2=5,vers=((x0+x1)/2,(y0+y1)/2-1,0)); L.lampe(2,(x0+x1)/2,(y0+y1)/2+1.5,-8.5,20*(x1-x0),3,forme='AREA',l2=5,vers=((x0+x1)/2,(y0+y1)/2-1,0))
    # le couloir du bas
    X2=XB+13; galerie_y(L,XB,X2,YB,F)
    L.torche(.35,2.3,F-.16,1,170,0); L.torche(2.0,2.3,F-.42,1,90,0) if False else None
    jonction(L,-3.4,F,z=.9,H=9.5); L.mur(-10,-3.3,0,9.5,1.4,'mur',-1,dens=.2,teinte=(.4,.42,.5)); L.torche(XB+7.4,YB+2.3,F-.42,1,130,0) if False else None
    # la lumière des fenêtres : or en haut (famille 1), bleue en bas (famille 2)
    for i,xw in enumerate(W): yw=sol_a(xw)+3.2; L.lampe(1 if i<3 else 2,xw+(-1.4 if i<3 else .6),yw+3.6,F+4.2,1500 if i<3 else 1200,1.1,forme='AREA',l2=1.6,vers=(xw+.4,yw-2.6,0)); 
    for i,xw in enumerate(W): L.lampe(1 if i<3 else 2,xw,sol_a(xw)+7.5,.2,60,3,forme='AREA',l2=3,vers=(xw,sol_a(xw),.4))
    L.torche(XB+4.6,YB+2.15,F-.42,1,110,0); L.torche(XB+10.2,YB+2.15,F-.42,1,110,0); L.points['fin']=X2; L.taille={'':2048,'proche':256,'coupe':128}; return L
def pilastre_h(L,x,z,y0,y1): L.boite(x-.28,x+.28,y0,y1,z-.26,z,'pierre','aAc',dens=.45,teinte=(.85,.88,.96))
def galerie_y(L,x0,x1,y,F):   # le couloir du bas : même mur jusqu'en haut, un pilier avant la salle du trône
    L.sol(x0,x1,-1.55,F,'dalles',y=y,dens=1.2); L.mur(x0,x1,y,y+9.5,F,'mur',-1,dens=.6); L.corniche(x0,x1,y+3.6,F,'pierre',e=.8)
    for x in (x0+3.4,x0+6.6,x0+9.9): pilastre_h(L,x,F,y,y+9.5)
    L.boite(x0,x1,y-.34,y,-1.69,-1.55,'pierre','cB',teinte=(.86,.88,.96),dens=.8); L.plan((x1,y-7.5,-1.55),(x0-x1,0,0),(0,7.2,0),'pierre',teinte=(.5,.52,.6),dens=.3); L.lampe(2,(x0+x1)/2,y+2.5,-8.5,620,3,forme='AREA',l2=9,vers=((x0+x1)/2,y,0)); jonction(L,x1,5.0,H=9.5,y=y,z=1.0)
    L.modele('bouclier',PH+'bouclier normand.glb',h=1.05); [L.poser('bouclier',x,y+1.9,F-.06,180) for x in (x0+8.2,)]
