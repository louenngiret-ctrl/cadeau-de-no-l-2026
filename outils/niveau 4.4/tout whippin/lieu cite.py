# la cité blanche : esplanade, escaliers géants, coupoles et aqueduc au soleil couchant
camera((-9,-44,4.6),(5,18,19),26); ciel(None,None,.6,HD+'rosendal_park_sunset_puresky_2k.hdr',95); soleil(250,20,5.2,(1,.74,.46),1.); brume(40,190); EXPO=-.75
BC=matiere('pierre blanche',PT+'medieval_blocks_02/medieval_blocks_02_diff_2k.jpg',4.6,(1.45,1.36,1.22),.5,.85,grand=.12,calme=.6,moyen=(.62,.60,.56)); BM=matiere('marbre',PT+'marble_01/marble_01_diff_2k.jpg',5.,(1.25,1.2,1.12),.25,.6,grand=.12,calme=.5,moyen=(.62,.60,.57)); DA=matiere('dalles',PT+'stone_tiles_02/stone_tiles_02_diff_2k.jpg',5.,(1.7,1.6,1.45),.8,.7,grand=.15,calme=.35,moyen=(.55,.52,.47)); OR_=uni('or',(.75,.48,.14),.3,None,0,.1); BL_=uni('coupole',(.05,.17,.27),.45,None,0,.25)
objet(maille('sol',[(-120,-60,0),(120,-60,0),(120,160,0),(-120,160,0)],[(0,1,2,3)],DA,False)); L=[]
# trois volées d'escaliers et leurs terrasses
def volee(x,y,z,l,n,h=.20,p=.42): return [bx((x,y+q*p+p*(n-q)/2,z+h*(q+.5)),(l/2,p*(n-q)/2+.02,h/2)) for q in range(n)]
L+=volee(4,2,0,26,26); L+=[bx((4,30,2.6),(34,17.1,2.6))]; L+=volee(4,20,5.2,18,30); L+=[bx((4,52,8.2),(30,19.3,3.0))]; L+=volee(4,42,11.2,12,30); L+=[bx((4,74,14.2),(24,19.6,3.0))]
for (x0,x1,y,z) in ((-29.5,-9.4,12.9,5.2),(17.4,37.5,12.9,5.2),(-25.5,-5.4,32.8,11.2),(13.4,33.5,32.8,11.2)):   # balustrades
    L+=[bx(((x0+x1)/2,y+.4,z+1.12),((x1-x0)/2,.26,.10)),bx(((x0+x1)/2,y+.4,z+.10),((x1-x0)/2,.26,.10))]+[bx((x,y+.4,z+.6),(.36,.36,.62)) for x in np.linspace(x0,x1,6)]; ba=tour_([(.10,0),(.17,.18),(.08,.42),(.16,.70),(.09,.92)],BM,10); [objet(ba,(x,y+.4,z+.18)) for x in np.arange(x0+.6,x1,.55)]
objet(boites(L,BC,'terrasses',.004)); L=[]
def colonne(x,y,z,h,r): objet(_FM.setdefault(('col',h,r),tour_([(r*1.35,0),(r*1.35,h*.03),(r*1.12,h*.045),(r,h*.07),(r*1.02,h*.4),(r*.86,h*.92),(r*1.05,h*.93),(r*1.35,h*.965),(r*1.45,h)],BM,26)),(x,y,z))
def portique(x,y,z,l,n,h,prof=5.,fr=True,cap=0):
    M=[]; 
    for i in range(n): colonne(x-l/2+l*i/(n-1),y,z,h,h*.062)
    M+=[bx((x,y+prof/2,z+h+.35),(l/2+.9,prof/2+.9,.35)),bx((x,y+prof/2,z+h+.95),(l/2+.7,prof/2+.7,.25)),bx((x,y+prof,z+h/2),(l/2+.4,.5,h/2))]
    if fr: M+=[bx((x,y+prof/2,z+h+1.2+j*.09),((l/2+1.)*(1-j/44),prof/2+.8,.05)) for j in range(44)]
    objet(boites(M,BC,'portique',.004)); objet(boites([bx((x-l/2+l*(i+.5)/(n-1),y+prof-.55,z+h*.42),(l/(n-1)*.24,.06,h*.40)) for i in range(n-1)],uni('ombre',(.05,.06,.09),.6),'baies'))
def dome(x,y,z,r,ht=1.2,tamb=.7,mat=None):
    n=20; objet(cylindre(r*1.04,r*1.04,r*tamb,BC,48),(x,y,z)); [colonne(x+r*1.12*math.cos(a),y+r*1.12*math.sin(a),z,r*tamb,r*.06) for a in np.linspace(0,6.28,n,False)]; objet(cylindre(r*1.25,r*1.25,r*.08,BC,48),(x,y,z+r*tamb)); P=[(r*1.08*math.cos(t),r*tamb+r*.08+r*ht*math.sin(t)) for t in np.linspace(0,1.45,16)]; objet(tour_(P,mat or BL_,48),(x,y,z)); zt=z+r*tamb+r*.08+r*ht; objet(tour_([(r*.16,-.05*r),(r*.14,r*.22),(r*.2,r*.24),(r*.09,r*.40),(.0,r*.72)],OR_,16),(x,y,z+zt-z)); objet(boites([bx((r*1.085*math.cos(a)*math.cos(t),r*1.085*math.sin(a)*math.cos(t),r*tamb+r*.08+r*ht*math.sin(t)*1.005),(r*.018,r*.035,r*.10),rot(0,-0.,a)@rot(0,-(math.pi/2-t)*-0+t-0*1.57,0)) for a in np.linspace(0,6.28,12,False) for t in np.linspace(.05,1.35,14)],OR_,'nervures'),(x,y,z))
portique(4,66,17.2,30,10,9.5,8.); dome(4,82,27.5,11.,1.15,.62); portique(-25,22,5.2,20,8,6.2,5.); portique(34,22,5.2,20,8,6.2,5.); portique(-20,46,11.2,16,7,5.6,5.); portique(28,46,11.2,16,7,5.6,5.)
dome(-34,58,14,5.5,1.3,.8); dome(44,58,14,5.5,1.3,.8); objet(boites([bx((-34,58,7),(7,7,7)),bx((44,58,7),(7,7,7))],BC,'socles'))
def tourelle(x,y,h,r,c=None): objet(cylindre(r,r*.86,h,BC,28),(x,y,0)); objet(cylindre(r*1.15,r*1.15,.5,BC,28),(x,y,h)); [colonne(x+r*.85*math.cos(a),y+r*.85*math.sin(a),h+.5,r*1.6,r*.10) for a in np.linspace(0,6.28,8,False)]; objet(cylindre(r*1.12,r*1.12,.35,BC,28),(x,y,h+.5+r*1.6)); objet(tour_([(r*1.05,0),(r*.98,r*.6),(r*.6,r*1.2),(r*.12,r*1.6),(0,r*2.3)],c or OR_,28),(x,y,h+.85+r*1.6))
for (x,y,h,r) in ((-16,60,31,2.6),(24,60,31,2.6),(-48,74,34,3.4),(60,80,38,3.6),(-60,40,18,2.8),(72,50,22,3.0),(-27,96,40,3.),(36,100,44,3.)): tourelle(x,y,h,r,BL_ if x%3==0 else None)
# la ville derrière : cubes blancs, terrasses, petites coupoles
L=[]
for _ in range(260):
    x=rnd.uniform(-130,140); y=rnd.uniform(48,150); 
    if -34<x<42 and y<100: continue
    w,d,h=rnd.uniform(3,7),rnd.uniform(3,7),rnd.uniform(5,17)+max(0,(y-60))*.16; L.append(bx((x,y,h/2),(w,d,h/2))); L.append(bx((x,y,h+.2),(w+.25,d+.25,.2)))
    if rnd.random()<.25: dome(x,y,h,min(w,d)*.7,1.,.3,rnd.choice([BL_,OR_,BL_]))
objet(boites(L,BC,'ville',.0)); VI=[]; 
for (p_,d_,_r) in L[::2]: VI+=[bx((p_[0]+rnd.uniform(-.8,.8)*d_[0],p_[1]-d_[1]-.02,rnd.uniform(.15,.92)*p_[2]*2),(.45,.06,.85)) for _ in range(7)]
objet(boites(VI,uni('fen',(.06,.07,.10),.5),'fen'))
# l'aqueduc
L=[]
for i in range(12):
    x=-118+i*10.5; L+=[bx((x,104,13),(1.2,1.6,13))]+[bx((x+5.25-math.cos(a)*4.6,104,24+math.sin(a)*4.6),(.5,1.5,.55),rot(0,a if 0 else math.pi/2-a if 0 else -(a-math.pi/2)*1.,0)) for a in np.linspace(0,math.pi,15)]+[bx((x+5.25,104,30.2),(5.3,1.8,1.2))]
objet(boites(L,BC,'aqueduc',.01))
# cyprès, bannières, vasques
CY=boites([bx((math.cos(a)*r*rnd.uniform(.5,1),math.sin(a)*r*rnd.uniform(.5,1),z),(.13,.13,.22),rot(*RS.uniform(0,3,3))) for z in np.linspace(.4,9,150) for r in (.95*math.sin(math.pi*min(1,(z+.4)/9.4))**.6,) for a in RS.uniform(0,6.28,22)],uni('cypres',(.035,.075,.03),.8,None,.2,.5),'cypres')
for (x,y,z,s) in ((-14,8,0,1.),(-19,9,0,1.1),(-25,8.6,0,.95),(22,8,0,1.),(27,9,0,1.1),(33,8.6,0,.95),(-13,28,5.2,.8),(20,28,5.2,.8),(-12,48,11.2,.8),(20,48,11.2,.8)): objet(CY,(x,y,z),(0,0,rnd.uniform(0,6)),s)
for i,x in enumerate((-10.5,18.5)):
    for y,z in ((1.4,0),(19,5.2)): objet(boites([bx((x,y,z+4.4),(.09,.09,4.4))],OR_,'mat')); V,Q,U=grille(14,24,lambda u,v,x=x,y=y,z=z:np.stack([x+.15+u*1.5,y+.22*np.sin(u*5+v*4)*u,z+8.4-v*4.6],1)); objet(maille('banniere',V,Q,uni('ban%d'%i,[(.10,.20,.48),(.80,.50,.12)][i],.9,None,.4,.05),True))
