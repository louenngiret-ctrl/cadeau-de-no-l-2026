from lieux1 import *
IM='/home/claude/b26/img/'
def os_prets(L):   # les os en 3D du niveau 2.5
    s=open(D25+'os.js').read(); t=s[s.index('{',s.index('OS25')):].rstrip().rstrip(';'); H=json.loads(re.search(r'tete:(\{.*?\}\s*\})',t,re.S).group(1)); D=base64.b64decode(re.search(r'donnees:\s*["\']([^"\']+)',t).group(1))
    m=bpy.data.materials.new('os'); m.use_nodes=True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.62,.54,.42,1)
    for n,h in H.items():
        q=np.frombuffer(D,np.uint16,h['n']*3,h['p']).reshape(-1,3)/65535.; mn,mx=np.array(h['mn']),np.array(h['mx']); p=mn+(mx-mn)*q; I=np.frombuffer(D,np.uint16,h['ni'],h['i']).reshape(-1,3)
        me=bpy.data.meshes.new('os '+n); me.from_pydata([B(v) for v in p],[],I.tolist()); me.materials.append(m); me.polygons.foreach_set('use_smooth',[True]*len(I)); me.update(); o=bpy.data.objects.new('os '+n,me); L.sc.collection.objects.link(o); L.simples(o,'os'); o.hide_render=True; o.hide_viewport=True; o.hide_set(True); L.cache['os '+n]=o
def un_os(L,n,x,y,z,rx,ry,rz,e):
    o=bpy.data.objects.new('os '+n,L.cache['os '+n].data.copy()); L.sc.collection.objects.link(o); C=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))   # jeu -> Blender
    M=Matrix.Translation((x,y,z))@Euler((0,ry,0)).to_matrix().to_4x4()@Euler((rx,0,0)).to_matrix().to_4x4()@Euler((0,0,rz)).to_matrix().to_4x4()@Matrix.Scale(e,4); o.matrix_world=C@M@C.inverted(); o['g']=''; L.obj.append(o)
def assis(L,x,z,ry,pench=.6,y0=0):   # squelette assis : ry = 0 regarde vers le fond (+z), pi vers nous
    c,s=math.cos(ry),math.sin(ry); p=lambda dx,dy,dz:(x+dx*c+dz*s,y0+dy,z-dx*s+dz*c); P=lambda n,d,rx,rz,e,dy=0:un_os(L,n,*p(*d),rx,ry+dy,rz,e)
    P('bassin',(0,.17,0),-.35,pench*.3,.40); P('cage',(pench*.05,.58,-.10),-.22,pench*.5,.52); P('crane',(pench*.20,.93,0),.42,pench*1.3,.215)
    for g in (-1,1): P('femur',(g*.16,.30,.26),1.15,0,.45,g*.22); P('tibia',(g*.24,.24,.62),-.55,0,.40,g*.2); P('tibia',(g*.30,.50,.02),.25,g*.25,.32); P('tibia',(g*.27,.26,.20),1.2,0,.27,g*-.4)
def os_epars(L,x0,x1,z0,z1,n,y=0):
    r=L.r
    for _ in range(n): un_os(L,r.choice(['tibia','femur','tibia']),r.uniform(x0,x1),y+.03,r.uniform(z0,z1),PI/2,r.uniform(0,6.28),r.uniform(0,6),.42)
    for _ in range(max(1,n//4)): un_os(L,'crane',r.uniform(x0,x1),y+.075,r.uniform(z0,z1),r.uniform(-.3,.5),r.uniform(0,6.28),r.uniform(-.7,.7),.21)
def cachots():
    X1,X2=14,32; H=16.5; F=4.0; L=Lieu('cachots',8,sondes=dict(x0=0,nx=41,dx=1,y0=.5,ny=2,dy=1.2,z0=-.1,nz=1,dz=1)); r=L.r; os_prets(L)
    # le couloir bas
    grand_couloir(L,0,X1,x_pil=[1.2,4.6,8.0,11.4],mur='pierre',t=(.66,.68,.76)); jonction(L,X1,F)
    ark(L,'chaine longue',85,h=1.5); ark(L,'chaine',33,h=.9); ark(L,'lanterne',26,h=.46); ark(L,'blocs',18,h=.42); ark(L,'cairn',8,h=.9); ark(L,'grille',75,h=2.0); ark(L,'fenetre grille',80,h=1.3); ark(L,'baril',43,h=.86); ark(L,'treuil',88,h=.9); ark(L,'torche ark',48,h=.6); ark(L,'jarres',59,h=.8)
    assis(L,2.9,1.18,PI+.25,.8); assis(L,9.7,1.2,PI-.3,-.7); os_epars(L,4,13,.4,1.3,10)
    for x in (3.4,6.5,9.2,12.6): [L.poser('chaine longue',x,2.3+1.42*k,1.12,50*x) for k in range(3)]
    L.modele('bouclier',PH+'bouclier normand.glb',h=.95); L.poser('bouclier',6.0,.05,1.36,200,1,rx=-14); L.poser('cairn',13.3,0,1.2,180,.7)
    # la grande salle
    L.sol(X1,X2,-1.6,F,'dalles',dens=1.3); C=[X1+1.75+2.9*i for i in range(6)]; W=2.3
    niv=[0,4.3,8.4,12.5]; trous=[(c,W,.0,2.75,'plein') for c in C]; L.mur(X1,X2,0,3.75,F,'mur',-1,trous=trous,prof=.35,teinte=(.80,.83,.92))
    for c in C:   # l'intérieur des cellules
        z0,z1=F+.35,F+2.5; L.sol(c-1.3,c+1.3,z0,z1,'dalles sombres',teinte=(.8,.8,.9)); L.plan((c+1.3,0,z1),(-2.6,0,0),(0,3.0,0),'pierre',teinte=(.72,.75,.85)); L.plan((c-1.3,0,z1),(0,0,z0-z1),(0,3.0,0),'pierre',teinte=(.62,.65,.75)); L.plan((c+1.3,0,z0),(0,0,z1-z0),(0,3.0,0),'pierre',teinte=(.62,.65,.75)); L.plafond(c-1.3,c+1.3,z0,z1,'pierre',3.0,teinte=(.5,.5,.6))
    for k,y in enumerate(niv[1:]):
        h1=(niv+[H])[k+2]; L.mur(X1,X2,y-.55,h1-.55,F,'mur',-1,trous=[(c,1.35,y,y+2.3,'plein') for c in C],prof=.5,teinte=(.72,.76,.88),dens=.6)
        for c in C: L.plan((c+.75,y-.02,F+1.6),(-1.5,0,0),(0,2.4,0),'pierre',teinte=(.25,.27,.33),dens=.4); L.poser('grille',c,y,F+.12,180,(.74,1.08,.8))
        L.boite(X1,X2,y-.18,y-.02,F-1.25,F,'planches','bcB',teinte=(.7,.62,.55),dens=.6)   # la coursive
        for i in range(10): xx=X1+1+1.8*i; L.boite(xx-.09,xx+.09,y-.36,y-.18,F-1.3,F,'bois médiéval','aAbc',teinte=(.6,.52,.45),dens=.5); L.boite(xx-.05,xx+.05,y-.02,y+.95,F-1.25,F-1.15,'bois médiéval','aAcBC',teinte=(.6,.52,.45),dens=.5)
        for yy in (.45,.9): L.boite(X1,X2,y+yy,y+yy+.07,F-1.23,F-1.17,'bois médiéval','bcBC',teinte=(.6,.52,.45),dens=.5)
    L.mur(X1,X2,H-.55,H,F,'mur',-1,dens=.4); L.plafond(X1,X2,-1.6,F,'pierre',H,teinte=(.4,.42,.5),dens=.4); L.mur(X1,X2,0,H,-1.6,'mur',1,dens=.25,groupe='proche')
    for x,s in ((X1,1),(X2,-1)):
        ho=2.75 if s>0 else 3.85
        for (y0,y1,z0,z1) in ((ho,H,-1.6,F),(0,ho,1.5,F)):
            if s>0: L.plan((x,y0,z1),(0,0,z0-z1),(0,y1-y0,0),'pierre',teinte=(.7,.73,.82),dens=.4,groupe='proche')
            else: L.plan((x,y0,z0),(0,0,z1-z0),(0,y1-y0,0),'pierre',teinte=(.7,.73,.82),dens=.4,groupe='proche')
    for x in (X1+3.2,X1+6.1,X1+9,X1+11.9,X1+14.8): pilastre(L,x,F,3.75,l=.42,p=.22,t=(.8,.82,.9))
    L.corniche(X1,X2,3.75,F,'pierre',e=.8); front(L,X1,X2); debouche(L,X1,X2); [L.boite(x-.52,x+.52,3.3,H,1.0,F,'pierre','aAc',teinte=(.62,.65,.74),dens=.35) for x in (X1,X2)]; L.mur(-1,X1,HT,H,1.5,'pierre',-1,dens=.2,teinte=(.35,.37,.44)); L.mur(X2,X2+9,HT,H,1.5,'mur',-1,dens=.2,teinte=(.4,.42,.5))
    # barreaux des cellules du bas
    L.modele('barreaux',L3+'prison_cell_door.glb',l=2.32); L.modele('lit',L3+'prison/004.glb',l=1.7); L.modele('chalit',PH+'vieux châlit.glb'); L.modele('tabouret',PH+'tabouret.glb'); L.modele('lit de fer',L3+'prison/005.glb',l=1.75)
    hb=L.cache['barreaux']['taille'][2]
    for i,c in enumerate(C):
        L.poser('barreaux',c,0,F+.18,180,(1,2.75/hb,1),groupe='grille' if i==5 else '')   # la sixième se lève (sceau de lune)
    q=L.cache['lit'];
    for i,c in enumerate(C):
        z=F+1.9
        if i in (0,2,4): L.poser('chalit',c-.25,0,z,90 if L.cache['chalit']['taille'][1]>L.cache['chalit']['taille'][0] else 0,.9)
        L.poser('chaine longue',c+(.8 if i%2 else -.8),1.5,F+2.38,r.uniform(0,90))
    L.image('vers',IM+'vers.png',h=1.45,teinte=(1,1,1)); L.image('batons',IM+'batons.png',h=1.75)
    # 1 le poète, 2 le tombé du ciel, 3 le compteur, 4 et 5 les voisins et le myope, 6 la cellule vide
    c=C[0]; L.poser('vers',c+.15,1.15,F+2.46); assis(L,c-.75,F+1.95,PI+.3,.5,y0=.0); L.modele('bougie bloc',PH+'gobelets de laiton.glb'); 
    c=C[1]; assis(L,c+.55,F+2.0,PI-.2,-.6); L.modele('baladeur',PH+'baladeur à cassettes.glb',l=.22); L.poser('baladeur',c-.25,.02,F+1.0,150,1.6); L.modele('planche',L3+'enfant/016.glb',l=.8); L.poser('planche',c-.75,.02,F+1.9,100,1,rz=0); L.modele('sac',L3+'enfant/002.glb',h=.42); L.poser('sac',c+.1,0,F+1.75,160)
    c=C[2]; L.poser('batons',c,.75,F+2.46); assis(L,c+.75,F+1.75,PI+.9,.4)
    c=C[3]; assis(L,c-.85,F+1.7,PI/2+PI,.4); L.modele('echiquier',PH+'échiquier.glb'); L.modele('caisse vivres',PH+'caisse de vivres.glb',h=.34); L.poser('caisse vivres',c-.1,0,F+1.6,0); L.poser('echiquier',c-.1,.34,F+1.6,10,.75); assis(L,c+.65,F+1.75,PI/2,-.3)
    c=C[4]; assis(L,c+.45,F+1.95,PI-.1,.3); L.modele('lunettes',PH+'lunettes rondes.glb'); L.modele('livre',L3+'arkkane/038.glb',h=.36); L.poser('livre',c-.35,.05,F+1.05,170,1,rx=82); L.poser('lunettes',c-.35,.13,F+1.02,170,1.3); L.poser('tabouret',c-.85,0,F+1.6,20)
    c=C[5]; L.boite(c-.42,c+.42,0,.46,F+1.35,F+2.0,'pierre','aAcB'); L.boite(c-.5,c+.5,.46,.56,F+1.27,F+2.08,'marbre','aAcbB',teinte=(.8,.8,.9)); L.poser('blocs',c+.95,0,F+2.1,160)
    # vie du lieu
    os_epars(L,X1+1,X2-1,2.0,3.7,16); L.poser('baril',X1+1.0,0,3.3,30); L.poser('baril',X1+1.7,0,3.45,80,.9); L.poser('baril',X2-.95,0,3.3,200,.95)
    for x,y in ((17.4,7.2),(20.3,10.8),(22.6,5.4),(25.6,9.2),(28.6,6.6),(30.4,11.5)):
        for k in range(int((H-y)/1.45)+1): L.poser('chaine longue',x,y+k*1.42,1.5+((x*7)%1.6),(x*50)%180)
    L.image('cage',IM+'cage.png',h=1.9); L.poser('cage',20.3,8.9,1.9); L.poser('cage',28.6,4.75,2.4)
    L.torche(6.3,2.15,1.16,1,120,0); L.torche(12.4,2.15,1.16,1,100,0)
    for x in (X1+3.2,X1+9,X1+14.8): L.torche(x,2.6,F-.32,1,120,0)
    # la suite : un couloir qui ne mène nulle part, et le faux mur
    X3=40; X_=lambda q:36.4-2.6*q/1000   # les joints de la matière « mur » (voir joints.py)
    L.sol(X2,X3,-1.6,1.5,'dalles',dens=1.4); L.mur(X2,X3,2.072,HT,1.5,'mur',-1); L.mur(X2,X3,0,HT,-1.6,'mur',1,dens=.4,groupe='proche'); L.plafond(X2,X3,-1.6,1.5,'pierre',HT,teinte=(.4,.42,.5),dens=.4)
    pierres(L,X2,X3,1.5,[(y0,y1,[(X_(p),X_(q)) for p,q in Q]) for y0,y1,Q in ((0,.494,[(-360,8),(8,187),(187,517)]),(.494,1.014,[(-254,-54),(-54,308)]),(1.014,1.55,[(-430,18),(18,377)]),(1.55,2.072,[(-156,40),(40,280)]))])
    pilastre(L,33.6,1.5,3.25); pilastre(L,38.9,1.5,3.25); L.corniche(X2,X3,3.35,1.5,'pierre',e=.7); front(L,X2,X3); debouche(L,X2,X3); jonction(L,X2,F)
    L.plan((X3,0,-1.6),(0,0,3.1),(0,HT,0),'pierre',teinte=(.8,.82,.9)); L.poser('cairn',39.4,0,.9,200,1); L.poser('blocs',39.2,0,-.2,60,.9)
    # derrière : une fente où les pierres se rangent, puis le passage
    xa,xb=34.95,37.6; L.sol(33.6,39,1.5,9,'dalles',dens=.7); L.plafond(33.6,39,2.0,9,'pierre',2.5,teinte=(.5,.52,.6),dens=.4)
    for (u0,u1) in ((33.6,xa),(xb,39)): L.mur(u0,u1,0,2.5,2.75,'pierre',-1,teinte=(.55,.58,.68),dens=.6)
    for s_,xx in ((1,xb),(-1,xa)): L.plan((xx,0,2.75 if s_<0 else 9),(0,0,(6.25 if s_<0 else -6.25)),(0,2.5,0),'pierre',teinte=(.7,.74,.84),dens=.6)
    L.points['faux mur']=[36.25,X_(517),X_(-430)]; jonction(L,0,3.6,dup=1)
    L.torche(33.6,2.15,1.16,1,150,0); L.torche(38.9,2.15,1.16,1,70,0)
    for c in C: L.lampe(2,c,2.3,F+1.3,30,.15)
    for c,k in ((C[0],14),(C[4],14)): L.lampe(0,c+.3,.9,F+1.1,k,.05); L.feux.append(dict(x=c+.3,y=.32,z=F+1.1,t=.13,mz=0,f=0,w=0,nom='bougie'))
    for x,y in ((X1+5,6.2),(X1+13,10.3)): L.poser('lanterne',x,y-.1,F-1.0,0); L.lampe(0,x,y+.1,F-1.0,60,.08)
    # la lune tombe d'une lucarne, tout en haut
    L.lampe(1,23,H-.3,.8,2600,1.2,forme='AREA',l2=2.4,vers=(24,0,2.2)); L.points.update(cellules=C,salle=[X1,X2]); L.taille={'':2048,'proche':256,'bloc':256}; return L
def ascenseurs():
    L=Lieu('ascenseurs',12,sondes=dict(x0=0,nx=17,dx=1,y0=.5,ny=2,dy=1.2,z0=-.1,nz=2,dz=2)); X=16; F=4.0; H=5.9; r=L.r
    L.sol(0,X,-1.6,F,'dalles',dens=1.3); D=[2.6,5.3,8.0,10.7,13.4]; W=1.55
    L.mur(0,X,0,H,F,'mur',-1,trous=[(x,W,.0,2.7,'ogive') for x in D],prof=.32,mb='pierre',teinte=(.92,.95,1)); L.mur(0,X,0,H,-1.6,'mur',1,dens=.4,groupe='proche'); L.plafond(0,X,-1.6,F,'pierre',H,teinte=(.55,.57,.66),dens=.7)
    L.plan((0,0,F),(0,0,-F-1.6),(0,H,0),'pierre',teinte=(.75,.77,.85)); L.plan((X,0,-1.6),(0,0,F+1.6),(0,H,0),'pierre',teinte=(.75,.77,.85)); front(L,0,X); debouche(L,0,X); L.mur(-6,0,0,HT,1.0,'pierre',-1,dens=.3,teinte=(.4,.42,.5)); L.mur(X,X+6,0,HT,1.0,'pierre',-1,dens=.3,teinte=(.4,.42,.5)); jonction(L,-.4,F); jonction(L,X+.4,F)
    for x in (.3,1.25,3.95,6.65,9.35,12.05,14.75,15.7): pilastre(L,x,F,H-.3,l=.42,p=.24)
    L.boite(0,X,H-.3,H,F-.3,F,'pierre','bc'); L.corniche(0,X,3.45,F,'pierre',e=.8)
    L.modele('porte cuivre',PH+'plat de bois sculpté.glb')
    laiton=(1.30,.93,.45)
    for i,x in enumerate(D):   # les vantaux : cuivre martelé, cloué ; ceux de la porte du château coulissent en jeu
        z=F+.26
        for s_ in (-1,1):
            g=f'vantail {"g" if s_>0 else "d"}' if i==2 else ''; x0,x1=(x,x+W/2) if s_>0 else (x-W/2,x)
            L.boite(x0,x1,0,2.72,z,z+.06,'bois médiéval','c'+('a' if s_>0 else 'A'),teinte=(1.35,1.0,.78) if i==2 else (.80,.66,.60),groupe=g)
            for y in (.22,.95,1.7,2.35): L.boite(x0+.05,x1-.05,y,y+.10,z-.025,z,'dorure','caAbB',teinte=(1,.96,.90) if i==2 else (.46,.40,.38),groupe=g)
            L.boite(x0+.02 if s_>0 else x1-.09,x0+.09 if s_>0 else x1-.02,0,2.6,z-.03,z,'dorure','caA',teinte=(1,.96,.90) if i==2 else (.46,.40,.38),groupe=g)
        if i==2:   # l'enseigne du château : une planche de chêne cerclée de fer, pendue à deux chaînes, gravée et dorée
            L.boite(x-.92,x+.92,3.02,3.62,F-.40,F-.32,'bois médiéval','aAcCbB',teinte=(1.25,1.0,.78)); [L.boite(x+s*.80-.035,x+s*.80+.035,2.98,3.66,F-.425,F-.30,'métal rouillé','aAcCbB',teinte=(.55,.52,.52)) for s in (-1,1)]
            for yy in (3.02,3.56): L.boite(x-.92,x+.92,yy,yy+.06,F-.42,F-.30,'métal rouillé','aAcCbB',teinte=(.55,.52,.52))
            [L.boite(x+s*.80-.02,x+s*.80+.02,3.64,4.4,F-.38,F-.34,'métal rouillé','aAcC',teinte=(.5,.48,.5)) for s in (-1,1)]; [L.boite(x+s*.80-.05,x+s*.80+.05,4.34,4.42,F-.40,F,'bois médiéval','aAcbB') for s in (-1,1)]
            L.image('enseigne chateau',IM+'enseigne chateau.png',l=1.42); L.poser('enseigne chateau',x,3.095,F-.43)
        # le cadran d'étage
        n=16; L.surf(lambda u,v,x=x:(x+math.cos(math.pi*u)*(.42-.12*v),3.16+math.sin(math.pi*u)*(.42-.12*v)*.8,F-.05),1.3,.12,'dorure',nu=n,teinte=(1,.96,.90)) if False else None
    # derrière la porte du château : la cabine éclairée
    x=8.0; z0=F+.34; L.sol(x-1,x+1,z0,z0+1.7,'planches',teinte=(.8,.7,.6)); L.plan((x+1,0,z0+1.7),(-2,0,0),(0,2.7,0),'planches',teinte=(.75,.55,.40)); L.plan((x-1,0,z0+1.7),(0,0,-1.7),(0,2.7,0),'planches',teinte=(.7,.5,.36)); L.plan((x+1,0,z0),(0,0,1.7),(0,2.7,0),'planches',teinte=(.7,.5,.36)); L.plafond(x-1,x+1,z0,z0+1.7,'planches',2.7)
    ark(L,'lanterne',26,h=.42); L.poser('lanterne',x+.6,2.2,z0+1.1,20); L.lampe(2,x+.55,2.15,z0+1.0,70,.08)
    for a,b in ((-1,1),): L.boite(x-.98,x+.98,1.0,1.06,z0+1.62,z0+1.7,'dorure','cbB',teinte=(1,.96,.90))
    # la machinerie : la machine à vapeur, les treuils, les engrenages, les câbles
    k=.088; L.modele('machine',L3+'model-of-the-watt-steam-engine-with-animation.glb',centre=False,ote=['^Cylinder.016$','^Cylinder.017$'],tri=26000,teinte=(2.4,2.2,2.0)); L.modele('volant',L3+'model-of-the-watt-steam-engine-with-animation.glb',centre=False,garde=['^Cylinder.016$','^Cylinder.017$'],tri=9000,teinte=(2.4,2.2,2.0))
    mx,mz=13.9,2.35; L.poser('machine',mx,0,mz,0,k); L.poser('volant',mx,0,mz,0,k,groupe='volant'); L.points['volant']=[mx+4.46*k,26.61*k,mz-1.66*k]
    ark(L,'treuil',88,h=.95); ark(L,'treuil a',89,h=1.0); ark(L,'roue',84,h=1.25); ark(L,'chaine longue',85,h=1.5); ark(L,'baril',43,h=.86); ark(L,'caisses',45,h=.75); ark(L,'torche ark',48,h=.6); ark(L,'boitier',82,h=1.0); ark(L,'pompe',81,h=1.1)
    L.poser('treuil',1.0,0,3.1,176); L.poser('roue',4.0,0,2.9,150); L.poser('boitier',11.9,0,3.2,190); L.poser('baril',.6,0,1.9,20); L.poser('caisses',6.7,0,3.2,185); L.poser('pompe',9.45,0,3.4,180)
    L.modele('engrenages',L3+'relique/018.glb',h=.5)
    for i,(n,x,y,h) in enumerate((('engrenage 1',1.3,3.95,1.15),('engrenage 3',2.35,4.2,.8),('engrenage 5',14.6,3.95,1.2),('engrenage 2',13.45,4.2,.75),('engrenage 4',6.45,4.35,.8),('engrenage 6',9.55,4.35,.8))): 
        L.image(n,IM+n+'.png',h=h); L.poser(n,x,y-h/2,F-.12-.05*(i%2),groupe='engrenage '+str(i)); L.points['engrenage '+str(i)]=[x,y,F-.12-.05*(i%2),h/2]
    for x in (D[0]-.3,D[1]+.25,D[3]-.25,D[4]+.3):
        for j in range(1): L.poser('chaine longue',x,3.4,F-.5,r.uniform(0,180))
    L.torche(3.95,2.35,F-.34,1,180,0); L.torche(6.65,2.35,F-.34,1,130,0); L.torche(9.35,2.35,F-.34,1,130,0); L.torche(12.05,2.35,F-.34,1,180,0)
    L.lampe(1,8,4.5,.6,40,3,forme='AREA',l2=14,vers=(8,0,1.6)); L.points.update(portes=D,fond=F); L.taille={'':2048,'proche':256,'coupe':128,'vantail g':256,'vantail d':256}; return L
def cabine():   # la cabine seule, dans le noir ; coupée devant pour qu'on y voie
    L=Lieu('cabine',2,sondes=dict(x0=-1,nx=3,dx=1,y0=.5,ny=2,dy=1.2,z0=0,nz=1,dz=1))
    L.modele('cabine',L3+'old_elevator.glb',l=2.5,tri=6000); t=L.cache['cabine']['taille']; print('cabine',t); L.poser('cabine',0,0,0,0)
    L.sol(-1.2,1.2,-1.0,1.0,'planches',y=.06,teinte=(.8,.7,.6)); L.boite(-1.25,1.25,-.05,.06,-1.05,1.05,'métal rouillé','aAbcC')
    ark(L,'lanterne',26,h=.42); L.poser('lanterne',.55,1.95,.4,20); L.lampe(0,.5,1.95,.2,60,.08); L.lampe(1,0,3,-3,20,2,forme='AREA',l2=2,vers=(0,1,0)); L.taille={'':256}; return L
