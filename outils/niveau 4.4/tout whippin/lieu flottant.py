# le marché flottant, vu d'en haut : barques chargées sur une eau turquoise
camera((-1.6,-17.0,15.6),(.8,2.6,0),30); ciel(None,None,.9,HD+'kloofendal_48d_partly_cloudy_puresky_2k.hdr',60); soleil(118,46,5.6,(1,.88,.68),.8); brume(18,45); EXPO=.25
EA=Mat('lagon'); g=EA.n('NewGeometry'); n=EA.n('TexNoise',i_Scale=.16,i_Detail=4.); EA.l(g.outputs['Position'],n.inputs[0]); c=mel(EA,rampe(EA,n.outputs[0],.35,.68),(.004,.17,.19),(.03,.42,.38)); w=EA.n('TexVoronoi',feature='SMOOTH_F1',i_Scale=.85); d=EA.n('TexNoise',i_Scale=.7,i_Detail=3.); EA.l(g.outputs['Position'],d.inputs[0]); ad=EA.n('VectorMath',operation='MULTIPLY_ADD'); EA.l(d.outputs[1],ad.inputs[0]); ad.inputs[1].default_value=(1.5,)*3; EA.l(g.outputs['Position'],ad.inputs[2]); EA.l(ad.outputs[0],w.inputs[0]); c=mel(EA,rampe(EA,w.outputs[0],.52,.80),c,mel(EA,1,c,(1.9,1.7,1.6),'MULTIPLY')); b=EA.n('Bump',i_Strength=.35,i_Distance=.12); EA.l(w.outputs[0],b.inputs['Height']); p=EA.n('BsdfPrincipled',i_Roughness=.06); EA.l(c,p.inputs['Base Color']); EA.l(b.outputs[0],p.inputs['Normal']); EA.l(p.outputs[0],EA.out.inputs[0])
objet(maille('eau',[(-60,-40,0),(60,-40,0),(60,60,0),(-60,60,0)],[(0,1,2,3)],EA.m,False))
BQ=[matiere('coque%d'%i,B+'vieux bois.webp',1.1,c_,.8,.7,obj=True,grand=.3) for i,c_ in enumerate([(1.3,.95,.65),(.35,.75,.85),(1.6,.42,.30),(1.5,1.15,.35),(.55,.85,.45)])]
def coque(L,l,h,mat):
    V=[];Q=[]; n=26; m=9
    for i in range(n+1):
        t=i/n*2-1; w=l/2*max(.03,(1-abs(t)**2.6)); z0=h*.55*abs(t)**3
        for j in range(m+1): a=math.pi*j/m; V.append((t*L/2,-math.cos(a)*w,z0+h*(1-math.sin(a)**.7)-.12))
        for j in range(m+1): a=math.pi*j/m; V.append((t*L/2*.97,-math.cos(a)*w*.90,z0+h*(1-math.sin(a)**.7*.88)-.09))
    k=2*(m+1)
    for i in range(n):
        for j in range(m): a=i*k+j; Q+=[(a,a+1,a+k+1,a+k)]; a+=m+1; Q+=[(a,a+k,a+k+1,a+1)]
        for a in (i*k,): Q+=[(a,a+k,a+k+m+1,a+m+1),(a+m,a+m+m+1,a+k+m+m+1,a+k+m)]
    o=[maille('coque',V,Q,mat,True),boites([bx((x,0,h*.52),(.13,l*.40,.03)) for x in np.linspace(-L*.30,L*.30,4)],MB2,'bancs',.006)]; return fusion(o)
CQ=[coque(5.4,1.5,.62,BQ[i]) for i in range(5)]; SAC=uni('sac',(.55,.43,.27),.95)
def barque(x,y,c,k,g,genre):
    M=Matrix.Translation((x,y,rnd.uniform(.10,.14)))@Matrix.Rotation(c,4,'Z'); r=random.Random(g); poser(M,CQ[k],(0,0,0))
    if genre in 'fF':
        for i in range(5):
            xx=-1.75+i*.62; f=r.randrange(7); 
            if i==2 and genre=='F': continue
            for q in range(58 if f<3 else 70): a=r.uniform(0,6.28); u=r.random()**.5; rr=.115 if f in (0,1,3) else .10; poser(M,fruit(f),(xx+.29*u*math.cos(a),.42*u*math.sin(a),.42+.26*(1-u*u)+r.uniform(-.02,.02)),0,rr*r.uniform(.85,1.1))
    elif genre=='t':
        for i in range(9): cc=r.choice([(.6,.08,.10),(.10,.22,.50),(.85,.58,.12),(.12,.40,.26),(.50,.14,.46),(.88,.84,.74)]); poser(M,boites([bx((0,0,.085*q),(.17,.40,.035)) for q in range(r.randint(3,6))],uni('et%s'%(cc,),cc,.95,None,0,.25),'et',.015),(-1.65+i*.40,r.uniform(-.06,.06),.44),r.uniform(-.1,.1))
    elif genre=='p': [poser(M,kit(r.choice(['pot de grès','vase de céramique','grand panier','panier d osier','pichet à fleurs']),r.uniform(.35,.6)),(-1.7+i*.45,r.uniform(-.25,.25),.36),r.uniform(0,6)) for i in range(8)]
    elif genre=='x': T_=touffe(1.75,.42,.20,900,[FE]+FL,.062); [poser(M,t_,(0,0,.62)) for t_ in T_]
    if g%3==0:
        cc=r.choice([(.80,.12,.10),(.90,.62,.14),(.10,.36,.48),(.94,.90,.80)]); V=[(q*1.05,1.1*math.sin(a)*.72,1.9+.42*math.cos(a)) for q in np.linspace(-1,1,8) for a in np.linspace(-1.25,1.25,12)]; Q=[(i*12+j,i*12+j+1,(i+1)*12+j+1,(i+1)*12+j) for i in range(7) for j in range(11)]; poser(M,maille('dais',V,Q,uni('dais%s'%(cc,),cc,.9,None,.35,.05),True),(1.1,0,0)); poser(M,boites([bx((x_,y_,1.15),(.03,.03,.88)) for x_ in (.15,2.05) for y_ in (-.62,.62)],MB2,'mats',.005),(0,0,0))
BT=[(-6.6,-5.2,.35,0,'F'),(-.9,-6.1,-.22,1,'x'),(4.9,-5.0,.30,2,'t'),(-8.6,-.9,.12,3,'p'),(-3.2,-1.7,-.30,4,'f'),(2.7,-1.2,.10,0,'p'),(8.6,-1.0,-.35,3,'f'),(-6.0,2.7,-.18,2,'t'),(-.2,2.6,.26,1,'F'),(5.6,2.9,-.14,4,'x'),(-9.9,6.4,.22,1,'f'),(-3.6,6.6,.08,0,'x'),(2.6,6.8,-.24,3,'t'),(8.9,6.5,.20,2,'F'),(-7.,10.6,-.1,4,'p'),(-.6,10.9,.18,2,'f'),(5.8,10.6,-.2,1,'p'),(12.6,2.6,.5,1,'f'),(12.,10.4,.1,0,'x')]
for g,(x,y,c,k,ge) in enumerate(BT): barque(x,y,c,k,g,ge)
# les quais et les maisons au fond, sur pilotis
for (x0,x1,y0,y1) in ((-22,22,14.2,17.6),(-15.2,-12.6,-8,14.4),(14.6,17.4,-6,14.4)):
    L=[]; ho=(x1-x0)>(y1-y0); n=int(((x1-x0) if ho else (y1-y0))/.27); L=[bx(((x0+.135+i*.27,(y0+y1)/2,.75+rnd.uniform(-.015,.015)),(.125,(y1-y0)/2,.03)) [0],((.125,(y1-y0)/2*rnd.uniform(.97,1.02),.03))) if ho else bx(((x0+x1)/2,y0+.135+i*.27,.75+rnd.uniform(-.015,.015)),((x1-x0)/2*rnd.uniform(.96,1.03),.125,.03)) for i in range(n)]
    L+=[bx((x,y,.1),(.11,.11,1.0)) for x in np.linspace(x0+.2,x1-.2,max(2,int((x1-x0)/2.4))) for y in np.linspace(y0+.2,y1-.2,max(2,int((y1-y0)/2.4)))]; objet(boites(L,MB2,'quai',.006))
for i in range(8): me=maison(5.4,5.,2,*PAL[(i*3)%8],pignon=i%2==0,g=20+i,volet=VOL[i%5]); objet(me,(-19.5+i*5.9,20.6,.75),(0,0,0))
for i in range(4): etal(Matrix.Translation((-16+i*10.4,16.4,.78)),3.,30+i,*[((.75,.12,.10),(.92,.88,.78)),((.12,.36,.46),(.92,.88,.78)),((.86,.58,.12),(.80,.22,.10)),((.46,.16,.42),(.92,.80,.62))][i],genre='ftfp'[i])
for (x,y) in [(-14.4,-5),(-13.6,-1.),(-14.2,3.6),(-13.5,8.),(15.6,-3.),(16.4,1.8),(15.5,6.6)]: objet(kit(rnd.choice(['grand panier','tonneau de vin','caisse de vivres','pot de grès']),rnd.uniform(.6,.95)),(x,y,.78),(0,0,rnd.uniform(0,6)))
NE=uni('nenuphar',(.08,.26,.07),.5,None,.2,.4)
for _ in range(70):
    x,y=rnd.choice([(-12.0,-6),(13.8,-4),(-11.6,3),(13.8,8),(-10.5,12.5),(10.5,13.4),(0,-9)]); x+=rnd.gauss(0,1.0); y+=rnd.gauss(0,1.6); r=rnd.uniform(.14,.34); n=16; objet(maille('n',[(0,0,0)]+[(r*math.cos(a),r*math.sin(a),0) for a in np.linspace(.25,6.0,n)],[(0,i,i+1) for i in range(1,n)],NE,False),(x,y,.03),(0,0,rnd.uniform(0,6)))
    if rnd.random()<.25: objet(fruit(4) if 0 else boites([bx((math.cos(a)*.07,math.sin(a)*.07,.06),(.05,.02,.05),rot(0,-.6,a)) for a in np.linspace(0,6.28,7)],FL[4],'nf'),(x,y,.04))
