# la salle du trône de Drakulah : nef gothique ruinée, escalier, rais de lune
camera((0,-15.5,2.0),(0,8,4.6),25); ciel((.10,.14,.26),(.16,.18,.28),.55); brume(8,40); EXPO=.9
P1=matiere('pierre noire',PT+'medieval_blocks_02/medieval_blocks_02_diff_2k.jpg',3.0,(.80,.78,.86),1.1,.8,obj=False,grand=.35,humide=.2,calme=.25,moyen=(.26,.25,.27)); P2=matiere('pierre taille',PT+'medieval_blocks_02/medieval_blocks_02_diff_2k.jpg',1.7,(.95,.93,1.02),.6,.7,grand=.3,humide=.25,calme=.35,moyen=(.30,.29,.31)); SO=matiere('dalle',PT+'stone_tiles_02/stone_tiles_02_diff_2k.jpg',2.6,(1.05,1.0,1.08),1.6,.5,grand=.35,humide=.55)
objet(maille('sol',[(-16,-18,0),(16,-18,0),(16,30,0),(-16,30,0)],[(0,1,2,3)],SO,False))
def ogive(x0,x1,z0,hf,y,e,p,mat,n=16):   # arc brisé en claveaux, plan xz
    w=(x1-x0); R=w*hf; xm=(x0+x1)/2; L=[]
    for s in (-1,1):
        cx=(x1 if s<0 else x0)-s*(R-w)*(-1) if 0 else (x0+R if s<0 else x1-R); th=math.acos((R-w/2)/R)
        for i in range(n): a=th*(i+.5)/n; q=(cx-math.cos(a)*R if s<0 else cx+math.cos(a)*R); L.append(bx((q,y,z0+math.sin(a)*R),(e,p,R*th/n*.54),rot(0,-s*0+(a if s<0 else -a),0)))
    return L
# les piliers fasciculés et les travées
L=[]
for y in range(-14,27,8):
    for s in (-1,1):
        x=s*8.2
        for a in np.linspace(0,6.28,8,False): objet(cylindre(.30,.28,9.6,P2,14),(x+.62*math.cos(a),y+.62*math.sin(a),0))
        L+=[bx((x,y,.35),(1.15,1.15,.35)),bx((x,y,.85),(.98,.98,.18)),bx((x,y,9.7),(1.05,1.05,.20)),bx((x,y,10.0),(1.2,1.2,.14)),bx((x,y,4.8),(.55,.55,4.9))]
    casse=y==10
    q=ogive(-8.2,8.2,10.1,.78,y,.34,.42,P1,18); L+=[r_ for i,r_ in enumerate(q) if not(casse and 9<=i<=17 or casse and 28<=i<=35)]
for y in range(-10,23,8):
    for s in (-1,1):   # murs latéraux percés de hautes fenêtres
        L+=[bx((s*13.2,y-3.0,7.5),(.5,1.0,7.5)),bx((s*13.2,y+3.0,7.5),(.5,1.0,7.5)),bx((s*13.2,y,1.3),(.5,2.2,1.3)),bx((s*13.2,y,14.2),(.5,2.2,.8)),bx((s*13.2,y,7.6),(.12,.10,5.4)),bx((s*13.2,y,6.2),(.10,2.0,.09)),bx((s*13.2,y,9.4),(.10,2.0,.09))]
objet(boites(L,P1,'nef',.03))
# le mur du fond et sa rosace brisée
L=[bx((s*11.2,24,8),(3.8,.6,8)) for s in (-1,1)]+[bx((0,24,2.6),(7.6,.6,2.6)),bx((0,24,17.2),(7.6,.6,1.8))]+[bx((s*3.7,24,10),(.42,.6,5.4)) for s in (-1,1)]+[bx((x,24,9.6),(.14,.25,4.6)) for x in (-6.2,-4.9,-1.8,0,1.8,4.9,6.2)]+[bx((0,24,zz),(7.4,.2,.12)) for zz in (7.8,10.6)]; objet(boites(L,P1,'fond',.03))
RO=[bx((4.6*math.cos(a),0,4.6*math.sin(a)),(.30,.35,.42),rot(0,-a,0)) for a in np.linspace(0,6.28,40)]
# l'estrade, l'escalier et le tapis
L=[bx((0,12.5-.0+q*.42-3.8,.11+q*.17),(5.8-q*.28,3.4+.0*q,.10)) for q in range(9)]; L=[bx((0,8.2+q*.44+4,.09+q*.18),(6.2-q*.22,4.4,.09)) for q in range(9)]; objet(boites(L,P2,'marches',.015))
TA=uni('tapis',(.055,.004,.008),.95,None,0,.1); objet(boites([bx((0,-3,.012),(1.35,11,.012))]+[bx((0,7.62+q*.44,.09+q*.18+.02),(1.35,.02,.10)) for q in range(9)]+[bx((0,7.85+q*.44,.19+q*.18),(1.35,.23,.012)) for q in range(9)]+[bx((0,14,.012+1.72),(1.35,2.6,.014))],TA,'tapis',.003))
# tentures en lambeaux, candélabres, gravats, chaînes
for s in (-1,1):
    for y in (-6,2,18):
        def dr(u,v,s=s,y=y): z=9.4-7.2*v*(.8+.2*np.sin(u*9+y)); return np.stack([s*(7.0)+0*u+.10*np.sin(u*22),y-1.0+u*2.0+.05*np.sin(v*9),z],1)
        V,Q,U=grille(40,40,dr); objet(maille('tenture',V,Q,uni('velours',(.05,.005,.010),.95,None,.1,.1),True))
CI=uni('cire',(.75,.68,.52),.5,None,.2,.1); FM=uni('flamme',(1,.5,.1),1,(1,.42,.10,26)); FEr=uni('fer',(.02,.02,.022),.4)
def candelabre(x,y,z,h=1.7):
    objet(boites([bx((0,0,h/2),(.03,.03,h/2)),bx((0,0,.03),(.22,.22,.03)),bx((0,0,h),(.42,.025,.025)),bx((0,0,h),(.025,.42,.025))],FEr,'cand'),(x,y,z)); 
    for a,b in ((-.4,0),(.4,0),(0,-.4),(0,.4),(0,0)): t=rnd.uniform(.14,.30); objet(cylindre(.035,.035,t,CI,10),(x+a,y+b,z+h)); objet(boites([bx((0,0,.05),(.014,.014,.05),rot(0,0,.7))],FM,'fl'),(x+a,y+b,z+h+t))
    lampe((x,y,z+h+.45),95,(1,.52,.20),.12)
for s in (-1,1): candelabre(s*3.3,11.6,1.6); candelabre(s*4.6,4.6,0,2.0); candelabre(s*5.4,-6.5,0,1.9)
RB=matiere('gravats',PT+'medieval_blocks_02/medieval_blocks_02_diff_2k.jpg',1.6,(.60,.58,.64),1.,.9,obj=True)
for _ in range(120): s=rnd.choice((-1,1)); x=s*(5.4+abs(rnd.gauss(0,1.6))); y=rnd.uniform(-13,16); r=rnd.uniform(.06,.42)*(1.6 if rnd.random()<.1 else 1); objet(boites([bx((0,0,0),(r,r*rnd.uniform(.6,1),r*rnd.uniform(.4,.8)))],RB,'bloc',r*.16),(x,y,r*.4),(rnd.uniform(-.4,.4),rnd.uniform(-.4,.4),rnd.uniform(0,6)))
# lumières : la lune par la droite et par la verrière
l=bpy.data.lights.new('lune','SUN'); l.energy=3.4; l.color=(.55,.70,1.); l.angle=math.radians(.8); o=bpy.data.objects.new('lune',l); o.rotation_euler=Vector((.86,.10,.62)).to_track_quat('Z','Y').to_euler(); COL.objects.link(o)
for p_,e_,c_,t_,v_ in (((0,34,13),9000,(.50,.62,1.),12,(0,10,2)),((0,-14,9),240,(.45,.55,.9),8,(0,6,2)),((0,13.4,7.5),420,(.62,.70,1.),1.6,(0,13.4,0))): l=bpy.data.lights.new('a','AREA'); l.energy=e_; l.color=c_; l.size=t_; o=bpy.data.objects.new('a',l); o.location=p_; o.rotation_euler=(Vector(p_)-Vector(v_)).to_track_quat('Z','Y').to_euler(); COL.objects.link(o)
