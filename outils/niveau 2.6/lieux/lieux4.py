from lieux3 import *
IMC='/home/claude/depot/assets/La chambre de la reine/'
def cadre_dore(L,x,y0,l,h,z,e=.13,g='',t=(1.75,1.25,.55)):   # cadre mouluré, doré, autour d'un tableau
    P=[(0,0),(.05,.02),(.07,.06),(.05,.10),(.02,.12),(0,.12)]
    for (a,b,c,d) in ((x-l/2-e,x+l/2+e,y0-e,y0),(x-l/2-e,x+l/2+e,y0+h,y0+h+e),(x-l/2-e,x-l/2,y0,y0+h),(x+l/2,x+l/2+e,y0,y0+h)): L.boite(a,b,c,d,z-.09,z,'métal rouillé','aAbBc',teinte=t,groupe=g); L.boite(a+.03,b-.03,c+.03,d-.03,z-.12,z-.09,'métal rouillé','aAbBc',teinte=(t[0]*1.15,t[1]*1.15,t[2]*1.2),groupe=g)
def trone():
    L=Lieu('trone',51,sondes=dict(x0=0,nx=23,dx=2,y0=.5,ny=3,dy=1.4,z0=-.1,nz=3,dz=1.7)); r=L.r; X=44; H=10.5; F=5.0; PX=[4.6+4.3*i for i in range(6)]; XT=35.2
    L.sol(0,X,-1.6,F,'marbre',teinte=(.62,.60,.68),dens=1.1); L.points.update(portraits=PX,trone=XT,fond=F)
    fen=[(6.75+4.3*i,1.25,4.9,9.1,'ogive') for i in range(5)]+[(29.2,1.4,3.6,9.1,'ogive'),(41.2,1.4,3.6,9.1,'ogive')]; tp=(.90,.90,.98); X_=lambda q:36.4-2.6*q/1000
    L.mur(0,33.2,0,H,F,'mur',-1,trous=fen[:-1],prof=.7,mb='pierre',teinte=tp); L.mur(37.2,X,0,H,F,'mur',-1,trous=fen[-1:],prof=.7,mb='pierre',teinte=tp); L.mur(33.2,37.2,3.094,H,F,'mur',-1,teinte=tp); L.mur(33.2,37.2,0,.62,F,'mur',-1,teinte=tp)
    pierres(L,33.2,37.2,F,[(y0,y1,[(X_(p),X_(q)) for p,q in Q]) for y0,y1,Q in ((.62,1.014,[(308,746)]),(1.014,1.55,[(18,377),(377,570),(570,1018)]),(1.55,2.072,[(40,280),(280,659)]),(2.072,2.594,[(136,469),(469,775)]),(2.594,3.094,[(187,517),(517,640)]))],groupe='secret',teinte=tp); L.mur(0,X,0,H,-1.6,'mur',1,dens=.25,groupe='proche'); L.plafond(0,X,-1.6,F,'planches',H,teinte=(.30,.26,.26),dens=.35); L.points['fenetres']=[[f[0],f[2],f[3],f[1]] for f in fen]
    for f in fen:
        for d in (-.21,.21): L.boite(f[0]+d*f[1]*.8-.03,f[0]+d*f[1]*.8+.03,f[2],f[3]-.3,F+.4,F+.48,'pierre','aAc')
        for q in (1.0,2.0,3.0): L.boite(f[0]-f[1]/2,f[0]+f[1]/2,f[2]+q,f[2]+q+.06,F+.4,F+.48,'pierre','cbB')
    # derrière : une fente où les pierres se rangent, puis un départ d'escalier éclairé par la lune
    L.sol(32.6,37.8,F,F+1.25,'dalles sombres',y=.62); L.sol(XT-.8,XT+.8,F+1.25,F+5,'dalles sombres',y=.62); L.plafond(32.6,37.8,F+.5,F+5,'pierre',3.4,teinte=(.4,.4,.45),dens=.4)
    for u0,u1 in ((32.6,XT-.8),(XT+.8,37.8)): L.mur(u0,u1,.62,3.4,F+1.25,'pierre',-1,teinte=(.6,.65,.75),dens=.6)
    L.plan((XT-.8,.62,F+5),(0,0,-3.75),(0,2.8,0),'pierre',teinte=(.7,.75,.85),dens=.6); L.plan((XT+.8,.62,F+1.25),(0,0,3.75),(0,2.8,0),'pierre',teinte=(.7,.75,.85),dens=.6)
    for k in range(9): L.boite(XT-.8,XT+.8,.62+.2*k,.82+.2*k,F+2.2+.3*k,F+5,'pierre','cB',teinte=(.8,.84,.95))
    for x,s in ((0,1),(X,-1)):
        ho=3.6
        for (y0,y1,z0,z1) in ((ho,H,-1.6,F),(0,ho,1.9,F)):
            if s>0: L.plan((x,y0,z1),(0,0,z0-z1),(0,y1-y0,0),'pierre',teinte=(.72,.72,.80),dens=.4,groupe='proche')
            else: L.plan((x,y0,z0),(0,0,z1-z0),(0,y1-y0,0),'pierre',teinte=(.72,.72,.80),dens=.4,groupe='proche')
    jonction(L,0,F,H=9.5,z=1.0,dup=1); jonction(L,X,F,H=H,l=1.3); front(L,0,X); debouche(L,0,X,w=.8); L.mur(X,X+7,0,H,1.6,'pierre',-1,dens=.3,teinte=(.4,.4,.47)); L.lampe(1,20,3.5,-9,1100,4,forme='AREA',l2=30,vers=(20,3.2,5))
    # colonnes de marbre sombre, arcs, corniche
    CX=[2.45+4.3*i for i in range(7)]+[42.9]
    for x in CX: L.colonne(x,F-1.25,.36,0,7.6,'marbre',teinte=(.50,.44,.50)); L.boite(x-.6,x+.6,7.6,7.85,F-1.85,F,'pierre','aAcb'); pilastre(L,x,F,7.6,l=.7,p=.16)
    for a,b in zip(CX,CX[1:]):
        w=b-a-1.2; xc=(a+b)/2; L.surf(lambda u,v,xc=xc,w=w:(xc+math.cos(PI*u)*w/2*1.0,7.85+math.sin(PI*u)*min(2.2,w/2)+.32*v,F-1.55),PI*w/2,.32,'pierre',nu=14); L.surf(lambda u,v,xc=xc,w=w:(xc-math.cos(PI*u)*w/2,7.85+math.sin(PI*u)*min(2.2,w/2),F-1.55+1.55*v),PI*w/2,1.5,'pierre',nu=14,teinte=(.7,.7,.78),dens=.6)
    L.corniche(0,X,1.15,F,'marbre',e=.45,teinte=(.55,.48,.55)); L.corniche(0,X,.30,F,'marbre',e=.9,teinte=(.45,.40,.46))
    # les six portraits, leurs cadres et leurs plaques
    K=[('roi 1',1.72),('roi 2',1.72),('roi 3',1.72),('roi 4',1.78),('roi 5 et 6',1.62),('roi 7',1.72)]
    from PIL import Image as PI2
    for x,(n,h) in zip(PX,K):
        w0,h0=PI2.open(IMC+'portrait '+n+'.webp').size; l=h*w0/h0; y0=1.95; L.image(n,IMC+'portrait '+n+'.webp',h=h); L.poser(n,x,y0,F-.06); L.plan((x+l/2+.05,y0-.05,F-.03),(-l-.1,0,0),(0,h+.1,0),'planches',teinte=(.2,.16,.14))
        L.boite(x-.42,x+.42,1.52,1.68,F-.05,F,'dorure','aAcbB',teinte=(1,.96,.90)); L.points.setdefault('cadres',[]).append([x,y0,l,h])
    # l'estrade : trois marches, tapis
    for i,(e,y) in enumerate(((0,.20),(.45,.41),(.9,.62))):
        L.boite(28.6+e*1.3,41.8-e*1.3,0,y,1.55+e*.9,F,'marbre','aAc',teinte=(.72,.70,.78)); L.boite(28.55+e*1.3,41.85-e*1.3,y-.05,y,1.50+e*.9,F,'marbre','aAcB',teinte=(.85,.82,.9))
    vel=(.42,.03,.07)
    L.sol(.6,X-.4,-.62,.62,'jacquard à fleurs',y=.012,teinte=(.55,.06,.10),dens=.8); [L.sol(.6,X-.4,s*.62-.05,s*.62+.05,'jacquard à fleurs',y=.014,teinte=(1.5,1.0,.4),dens=.5) for s in (-1,1)]
    L.sol(XT-.8,XT+.8,.62,1.5,'jacquard à fleurs',y=.012,teinte=(.55,.06,.10))
    for y,z0,z1 in ((.20,1.50,1.905),(.41,1.905,2.31),(.62,2.31,3.1)): L.sol(XT-.8,XT+.8,z0,z1,'jacquard à fleurs',y=y+.008,teinte=(.55,.06,.10)); L.plan((XT+.8,y-.205,z0-.008),(-1.6,0,0),(0,.21,0),'jacquard à fleurs',teinte=(.5,.05,.09))
    # les trônes : bois doré, cuir et vitrail bleu ; celui de la reine, plus haut, s'enfonce (groupe « trone »)
    L.modele('grand trone',L3+'trone.glb',h=3.55,teinte=(1.75,1.40,1.05)); L.modele('trone prince',L3+'trone.glb',h=2.35,teinte=(1.35,1.1,.9)); L.modele('lion',PH+'tête de lion.glb',h=.40); L.modele('couronne',L3+'golden-crown.glb',h=.42); L.modele('coussins',PH+'coussins.glb',h=.5)
    g='trone'; L.boite(XT-.95,XT+.95,.62,.80,F-2.15,F-.42,'marbre','aAcB',teinte=(.95,.90,.98),groupe=g); L.boite(XT-.99,XT+.99,.76,.80,F-2.19,F-.42,'dorure','aAcB',teinte=(1,.96,.90),groupe=g)
    L.sol(XT-.62,XT+.62,F-2.10,F-.5,'jacquard à fleurs',y=.808,teinte=(.5,.05,.10),groupe=g); L.poser('grand trone',XT,.80,F-1.10,180,groupe=g)
    # un croissant d'or au-dessus du vitrail, tenu par une tige
    n=16; L.surf(lambda u,v:(XT-math.sin(-2.3+4.6*u)*.33,4.86-math.cos(-2.3+4.6*u)*.33+v*.17*math.sin(PI*u),F-.60),2,.17,'dorure',nu=n,teinte=(1,.96,.90),groupe=g); L.boite(XT-.02,XT+.02,4.0,4.55,F-.62,F-.58,'dorure','aAc',teinte=(1,.96,.90),groupe=g)
    # le dais : une couronne d'or au mur et deux grands pans de velours bleu nuit retenus par des embrasses
    ve=(.24,.30,.95); q_=lambda v:(.30+1.62*(v/.55)**.75 if v<.55 else 1.92-.10*math.sin((v-.55)/.45*PI)+.06*((v-.55)/.45)); l_=lambda v:(.62+.35*math.sin(v/.55*PI)-.30*(v/.55) if v<.55 else .32+.42*((v-.55)/.45)**.7)
    for s in (-1,1):
        L.surf(lambda u,v,s=s:(lambda V:(XT+s*q_(V)+(.5-u)*l_(V),6.35-(6.35-.66)*V,F-.20-.10*math.sin(u*31+V*2)-.22*(1-V)))(1-v),1.6,6.0,'jacquard à fleurs',nu=44,nv=30,teinte=ve,dens=.8)
        L.boite(XT+s*1.92-.20,XT+s*1.92+.20,3.16,3.26,F-.40,F-.04,'dorure','aAcbB',teinte=(1,.96,.90))
    L.surf(lambda u,v:(XT+math.cos(PI*u)*.95,6.30+.34*v+.05*math.sin(u*9*PI)**2*v,F-.05-math.sin(PI*u)*.62),3,.34,'dorure',nu=36,teinte=(1,.96,.90)); L.surf(lambda u,v:(XT+math.cos(PI*u)*.90,5.98+.36*v-.06*abs(math.sin(u*7*PI)),F-.05-math.sin(PI*u)*.58),3,.36,'jacquard à fleurs',nu=56,teinte=ve,dens=.8)
    # deux bornes de marbre, une tête de lion sur chacune, une vasque de feu dessus
    for s in (-1,1):
        x=XT+s*2.45; L.boite(x-.34,x+.34,.62,1.62,F-2.05,F-1.37,'marbre','aAc',teinte=(.72,.68,.78)); L.boite(x-.42,x+.42,1.62,1.74,F-2.13,F-1.29,'marbre','aAcbB',teinte=(.95,.9,1)); L.boite(x-.42,x+.42,.62,.74,F-2.13,F-1.29,'marbre','aAcB',teinte=(.95,.9,1))
        L.poser('lion',x,.98,F-2.08,180,1); L.tour([(.10,1.74),(.07,1.80),(.07,1.90),(.30,2.05),(.33,2.12),(.29,2.12),(.05,2.0)],x,F-1.71,'dorure',seg=18,teinte=(1,.96,.90)); L.flamme(x,2.12,F-1.71,.42,90,2,'vasque')
    for s in (-1,1):
        L.poser('trone prince',XT+s*4.25,.62,F-.95,180)
        L.surf(lambda u,v,s=s:(XT+s*4.25+(.80)*(1-2*u),.62+4.0*v,F-.06-.06*math.sin(u*19)),1.6,4.0,'jacquard à fleurs',nu=36,teinte=(.62,.05,.13),dens=.8); L.boite(XT+s*4.25-.9,XT+s*4.25+.9,4.58,4.66,F-.16,F-.02,'dorure','aAcbB',teinte=(1,.96,.90))
    # tentures, armures, candélabres
    ark(L,'candelabre',61,h=.6); ark(L,'bannieres',36,h=2.2)
    for n in ('grise','bleue'): L.image('armure '+n,IM+'armure '+n+'.png',h=1.95)
    for x,n in ((2.45,'grise'),(27.9,'bleue')): L.boite(x-.45,x+.45,0,.35,1.75,2.55,'marbre','aAcB',teinte=(.5,.45,.52)); L.poser('armure '+n,x,.35,2.1)
    L.modele('lustre',PH+'grand lustre.glb',h=1.7)
    for x in (10.9,23.8,35.2): L.poser('lustre',x,6.1,.9,0); [L.flamme(x+.62*math.cos(a),7.02,.9+.62*math.sin(a),.16,0,2,'lustre') for a in [k*PI/4 for k in range(8)]]; L.lampe(2,x,7.0,.9,620,.6)
    for x in (29.6,40.8):
        L.tour([(.26,.41),(.24,.46),(.05,.52),(.04,1.75),(.16,1.82),(.02,1.84)],x,2.5,'dorure',seg=12,teinte=(1,.96,.90)); 
        for d in ((.12,0),(-.12,.02),(0,-.10),(0,.10),(0,0)): L.boite(x+d[0]-.02,x+d[0]+.02,1.84,2.02,2.5+d[1]-.02,2.5+d[1]+.02,'papier peint défraîchi','aAcC',teinte=(1.6,1.5,1.3)); L.flamme(x+d[0],2.04,2.5+d[1],.12,7,0,'bougie')
    for i,x in enumerate(CX[:7]): 
        if i%2==0: L.torche(x,2.6,F-1.25-.40,1,210,0)
    # la lune : un grand faisceau sur le trône de la reine, un clair de lune par les hautes fenêtres
    L.lampe(1,XT-6.5,H-.4,-1.0,9000,.5,forme='SPOT',vers=(XT,1.4,F-1.3),ang=17); L.lampe(1,20,H-.3,1,120,3,forme='AREA',l2=36,vers=(20,0,1.5))
    for f in fen: L.lampe(1,f[0]+.8,f[3]+1.2,F+3.2,620,1.0,forme='AREA',l2=1.2,vers=(f[0]-.5,1.0,.4))
    L.taille={'':2048,'proche':256,'coupe':128,'trone':512,'secret':512}; return L
def tour():
    """La tour : 80 marches autour d'un noyau, quatre fenêtres, puis un palier et la bibliothèque (au nord, vers -z)"""
    NM=80; DA=18; HM=.20; RI,RE=.42,2.45; L=Lieu('tour',61,sondes=dict(x0=-1.8,nx=5,dx=.9,y0=.6,ny=11,dy=1.75,z0=-5.1,nz=9,dz=.85)); r=L.r; YP=NM*HM; an=lambda i:math.radians(180+i*DA); P=lambda R,a,y:(R*math.sin(a),y,R*math.cos(a))   # marche i ; a=180° : vers le nord
    for i in range(-3,NM+7):   # sept secteurs plats de plus : le palier tourne avec la tour, sans trou
        a0,a1=an(i),an(i+1); y=min(YP,max(0,(i+1)*HM)) if i>=0 else 0.; m=3
        L.surf(lambda u,v,a0=a0,a1=a1,y=y:P(RI+(RE-RI)*(v),a1-(a1-a0)*u,y),(RI+RE)/2*(a1-a0),RE-RI,'dalles de pierre',nu=m)
        if i>=NM: L.surf(lambda u,v,a0=a0,a1=a1:P(RI+(RE-RI)*v,a0+(a1-a0)*u,YP-.22),(RI+RE)/2*(a1-a0),RE-RI,'pierre',nu=m,teinte=(.6,.62,.7),dens=.6)
        if i==NM+6: L.surf(lambda u,v,a=a1:P(RI+(RE-RI)*(1-u),a,YP-.22+.22*v),RE-RI,.22,'pierre',teinte=(.85,.87,.95)); GC=a1
        if 0<=i<NM: L.surf(lambda u,v,a0=a0,y=y:P(RI+(RE-RI)*u,a0,y-HM+HM*v),RE-RI,HM,'pierre',teinte=(.85,.87,.95))
    # dessous des marches (hélice lisse), noyau, mur
    for k in range(NM//10): b0,b1=an(k*10),an(k*10+10); L.surf(lambda u,v,k=k,b0=b0,b1=b1:P(RI+(RE-RI)*v,b0+(b1-b0)*u,(k*10+10*u)*HM-.30),1.44*(b1-b0),RE-RI,'pierre',nu=14,teinte=(.6,.62,.7),dens=.6)
    L.tour([(RI,-.2),(RI,YP+3.2)],0,0,'pierre',seg=20,teinte=(.95,.97,1.0),dens=.7)
    W=[(12,'a'),(30,'b'),(48,'c'),(66,'d')]; wd=30; L.points['fenetres']=[]; hauts=YP+3.2
    S=24; dA=360/S
    ouv={}
    for (i,_) in W: a=(180+(i+.5)*DA)%360; k=int(round((a-dA/2)/dA))%S; ouv.setdefault(k,[]).append(((i+1)*HM+.85,(i+1)*HM+2.45,i))
    kp=[k for k in range(S) if min(abs((k+.5)*dA-180),360-abs((k+.5)*dA-180))<25]
    for k in range(S):
        a0,a1=math.radians(k*dA),math.radians((k+1)*dA); Y=[-.2]
        trous=sorted(ouv.get(k,[])); 
        if k in kp: trous=[(YP,YP+2.7,'palier')]
        cur=-.2
        for t in trous+[(hauts,hauts,None)]:
            if t[0]>cur+.01: L.surf(lambda u,v,a0=a0,a1=a1,c=cur,d=t[0]:P(RE,a1-(a1-a0)*u,c+(d-c)*v),RE*(a1-a0),t[0]-cur,'mur',nu=2,nv=max(1,int((t[0]-cur)/2)),dens=.8,uv0=(RE*a0,cur))
            if t[2] is not None and t[2]!='palier':
                y0,y1=t[0],t[1]; ro=RE+.55; L.points['fenetres'].append([t[2],*P(RE+.5,(a0+a1)/2,(y0+y1)/2),(a0+a1)/2,y1-y0])
                for (aa,s) in ((a0,1),(a1,-1)): L.surf(lambda u,v,aa=aa,s=s,y0=y0,y1=y1:P(RE+(.55)*(u if s<0 else 1-u),aa,y0+(y1-y0)*v),.55,y1-y0,'pierre',teinte=(.9,.92,1))
                L.surf(lambda u,v,y0=y0:P(RE+.55*v,a0+(a1-a0)*u,y0),RE*(a1-a0),.55,'pierre',nu=2); L.surf(lambda u,v,y1=y1:P(RE+.55*(1-v),a0+(a1-a0)*u,y1),RE*(a1-a0),.55,'pierre',nu=2)
                for q in (.33,.66): L.surf(lambda u,v,q=q,y0=y0,y1=y1:P(RE+.42,a1-(a1-a0)*(q+.03*(u-.5)*2),y0+(y1-y0)*v),.05,y1-y0,'métal rouillé',teinte=(.4,.4,.42))
                L.surf(lambda u,v,y0=y0,y1=y1:P(RE+.42,a1-(a1-a0)*u,(y0+y1)/2-.02+.04*v),RE*(a1-a0),.04,'métal rouillé',nu=2,teinte=(.4,.4,.42))
            cur=max(cur,t[1])
    L.plafond(-RE,RE,-RE,RE,'planches',hauts,teinte=(.5,.42,.36),dens=.6)
    # le palier : au bout de l'escalier, vers le nord ; un court passage voûté, plein et fermé, jusqu'à la bibliothèque
    z0,z1=-6.05,-2.2; hp=2.7; LX=RE*math.sin(math.radians(30)); zc=-RE*math.cos(math.radians(30))
    L.sol(-LX,LX,z0,-1.75,'dalles de pierre',y=YP-.004); L.sol(-.60,.60,z0+.46,-2.36,'jacquard à fleurs',y=YP+.006,teinte=(.42,.05,.12),dens=.8)
    L.plan((-LX,YP,zc),(0,0,z0-zc),(0,hp,0),'mur',teinte=(.95,.97,1.05)); L.plan((LX,YP,z0),(0,0,zc-z0),(0,hp,0),'mur',teinte=(.95,.97,1.05)); L.plafond(-LX,LX,z0,zc,'planches',YP+hp,teinte=(.6,.5,.42))
    for z in (-3.1,-4.35,-5.6): L.boite(-LX,LX,YP+hp-.20,YP+hp,z-.10,z+.10,'bois médiéval','bcC',teinte=(.8,.62,.48))
    # l'encadrement de pierre du passage, posé dans l'arrondi du mur
    for s in (-1,1): L.boite(min(s*(LX-.24),s*(LX+.30)),max(s*(LX-.24),s*(LX+.30)),YP,YP+hp-.02,zc-.22,zc+.30,'pierre','aAcC',teinte=(1,1.02,1.1))
    L.boite(-LX-.30,LX+.30,YP+hp-.34,YP+hp+.06,zc-.24,zc+.34,'pierre','bBcC',teinte=(1,1.02,1.1))
    for s in (-1,1): x0,x1=(-LX,-1.0) if s<0 else (1.0,LX); L.plan((x0,YP,z0),(x1-x0,0,0),(0,hp,0),'pierre',teinte=(.8,.82,.9))
    L.plan((-1.0,YP+2.45,z0),(2.0,0,0),(0,hp-2.45,0),'pierre',teinte=(.8,.82,.9))
    import portes as PO; PO.bibliotheque(L,YP,z0,(1.30,.88,.62),(1.10,1.0,.85),PH)
    for a,b in ((-.62,-.585),(.585,.62)): L.boite(a,b,YP+.004,YP+.009,z0+.45,-2.35,'dorure','B',teinte=(1.0,.86,.62))
    for a,b in ((z0+.45,z0+.485),(-2.385,-2.35)): L.boite(-.62,.62,YP+.004,YP+.0095,a,b,'dorure','B',teinte=(1.0,.86,.62))
    # le garde-corps au bout du palier, au-dessus du vide de l'escalier
    for q in range(7): R_=RI+.12+(RE-RI-.2)*q/6; p=P(R_,GC-.03,0); L.boite(p[0]-.025,p[0]+.025,YP,YP+.92,p[2]-.025,p[2]+.025,'bois médiéval','aAcC',teinte=(.9,.7,.55))
    L.surf(lambda u,v:P(RI+(RE-RI)*u,GC-.03+(v-.5)*.09,YP+.92+.0*v),RE-RI,.12,'bois médiéval',teinte=(1,.8,.6)); L.surf(lambda u,v:P(RI+(RE-RI)*(1-u),GC-.075,YP+.84+.08*v),RE-RI,.08,'bois médiéval',teinte=(1,.8,.6))
    # un peu de vie : bougies dans des niches, toiles, une chaise de garde
    ark(L,'lanterne',26,h=.42); L.modele('tabouret',PH+'tabouret.glb'); L.modele('caisse ferree',PH+'caisse ferrée.glb',h=.5); ark(L,'chaine longue',85,h=1.5)
    for i in (4,22,40,58,74): a=an(i); p=P(RE-.30,a,(i+1)*HM+1.95); L.torche(p[0],p[1],p[2],w=75,mz=math.cos(a),mx=math.sin(a),t=.62)
    [L.torche(s*(LX-.05),YP+1.75,-4.75,mz=0,mx=s,w=78,t=.62) for s in (-1,1)]; L.lampe(0,0,YP+2.35,z0+1.5,26,.35,vers=(0,YP+1.2,z0)) 
    for f in L.points['fenetres']: a=f[4]; q=P(RE+2.2,a,f[2]+1.5); L.lampe(1,*q,480,.7,forme='AREA',l2=.9,vers=P(.6,a,f[2]-1.2))
    L.lampe(1,0,YP+2.6,-1.2,40,1.2,forme='AREA',l2=1.6,vers=(0,YP,-2.4)); L.lampe(2,0,YP+1.7,z0-.9,140,1.4,forme='AREA',l2=2.0,vers=(0,YP+1.0,-2.5)); L.points.update(palier=[YP,z0,z1],marche=[NM,DA,HM,RI,RE]); L.taille={'':2048,'front g':1024,'front d':1024}; return L
