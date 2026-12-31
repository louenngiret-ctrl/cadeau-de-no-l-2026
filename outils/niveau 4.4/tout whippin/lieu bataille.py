# la plaine de guerre : boue, lances plantées, chariots brisés, fumées ; un ciel bas
camera((-1.,-19,2.0),(1.,16,4.3),26); ciel(None,None,.6,HD+'wasteland_clouds_puresky_2k.hdr',40); soleil(205,17,3.6,(1,.78,.55),1.6); brume(14,120); EXPO=-.1
def H_(x,y): b=np.stack([x,y,x*0],1); h=.55*fbm(b*.07,4)+.16*fbm(b*.5+3,4)+np.clip((y-46)/40,0,1)**1.5*13*(.6+.7*fbm(b*.02+4,3)); return h-1.0*sum(np.exp(-((x-a)**2+(y-c)**2)/r**2) for a,c,r in ((-6,-6,2.6),(7,1,3.2),(-12,12,3.6),(13,19,3.),(2,25,3.4)))
H0=lambda x,y:float(H_(np.array([float(x)]),np.array([float(y)]))[0]); BO=matiere('boue',T+'tex litiere.webp',3.,(.72,.60,.48),1.4,.7,R+'herbe sol.webp',(.86,1.12),(.55,.55,.33),2.2,grand=.4,humide=.5,calme=.3,moyen=(.20,.16,.12))
terrain(H_,-90,90,-24,130,620,560,BO); objet(maille('flaques',[(-90,-24,-.62),(90,-24,-.62),(90,45,-.62),(-90,45,-.62)],[(0,1,2,3)],eau('flaque',(.05,.05,.05),.03,1.6,.08),False))
HE=[herbe(matherbe('herbe morte',(.09,.075,.035),(.20,.15,.07),.4),500,.32,1.2,.010,True) for _ in range(3)]
for _ in range(620): y=-17+50*rnd.random()**1.5; x=(y+20)*rnd.uniform(-.9,.9); z=H0(x,y); z>-.45 and objet(rnd.choice(HE),(x,y,z-.04),(0,0,rnd.uniform(0,6)),rnd.uniform(.7,1.3))
FEr=uni('fer',(.10,.10,.11),.35,None,0,.3); HA=boites([bx((0,0,1.25),(.022,.022,1.25))],MB,'hampe'); PO_=boites([bx((0,0,2.62),(.05,.012,.16),rot(0,0,.0)),bx((0,0,2.80),(.02,.010,.09))],FEr,'pointe'); EP=fusion([boites([bx((0,0,.55),(.045,.008,.55))],FEr,'lame'),boites([bx((0,0,1.12),(.17,.025,.025)),bx((0,0,1.26),(.022,.022,.12)),bx((0,0,1.40),(.04,.04,.04))],MB,'garde',.003)])
LA=fusion([HA.copy(),PO_.copy()])
for _ in range(230): y=-13+58*rnd.random(); x=(y+22)*rnd.uniform(-.85,.85); objet(LA if rnd.random()<.7 else EP,(x,y,H0(x,y)-.25),(rnd.gauss(0,.22),rnd.gauss(0,.22),rnd.uniform(0,6)),rnd.uniform(.95,1.2))
def drap(x,y,h,c,g):
    z=H0(x,y); objet(boites([bx((0,0,h/2),(.05,.05,h/2)),bx((.75,0,h-.2),(.85,.035,.035))],MB,'mat'),(x,y,z-.2),(.06*g,.05*(g-1),rnd.uniform(-.5,.5)))
    def f(u,v): lo=3.0*(.72+.28*np.abs(np.sin(u*13+g*3))*np.sin(u*7+g)); return np.stack([x-.05+u*1.6,y+.18*np.sin(v*5+u*3+g)*v,z+h-.4-v*lo],1)
    V,Q,U=grille(26,40,f); objet(maille('drap',V,Q,uni('drap%d'%g,c,.95,None,.35,.05),True))
for g,(x,y,h,c) in enumerate([(-5.2,-3.5,5.2,(.32,.035,.03)),(6.5,5,5.6,(.05,.10,.24)),(-11,10,5.8,(.32,.035,.03)),(12.5,14,6.,(.05,.10,.24)),(-3,26,6.,(.30,.20,.06)),(18,30,6.4,(.05,.10,.24)),(-19,28,6.4,(.32,.035,.03))]): drap(x,y,h,c,g)
def roue(r=.8): return boites([bx((0,math.cos(a)*r,math.sin(a)*r),(.06,.20,.06),rot(a+math.pi/2,0,0)) for a in np.linspace(0,6.28,17)[:-1]]+[bx((0,0,0),(.03,r,.035),rot(a)) for a in np.linspace(0,math.pi,6)[:-1]]+[bx((0,0,0),(.14,.12,.12))],MB,'roue',.006)
R_=roue()
for (x,y,a,b,c) in ((-7.6,-8.4,1.35,.1,.4),(5.6,-9.6,1.2,.3,2.),(9.6,4,.25,.1,.7),(-9,3,.1,.35,1.2)): objet(R_,(x,y,H0(x,y)+.35),(a,b,c))
objet(boites([bx((0,0,.75),(1.1,2.3,.07)),bx((-1.1,0,1.05),(.05,2.3,.32)),bx((0,2.3,1.05),(1.1,.05,.32)),bx((.4,-3.2,.55),(.06,1.3,.06),rot(.2))]+[bx((rnd.uniform(-1,1),rnd.uniform(-2,2),1.),(.05,.8,.03),rot(*RS.uniform(-1,1,3))) for _ in range(9)],MB,'chariot',.02),(8.6,-3.4,H0(8.6,-3.4)),(.18,.30,.8))
# une machine de siège couchée, au loin, et des palissades
objet(boites([bx((s*1.6,0,2.2),(.16,.16,2.6),rot(.0,-s*.28,0)) for s in (-1,1)]+[bx((0,0,.3),(2.4,.2,.2)),bx((0,1.6,4.6),(.17,4.6,.17),rot(.62)),bx((0,-3.0,1.4),(.8,.7,.7),rot(.62)),bx((-1.7,0,.3),(.2,3.4,.2)),bx((1.7,0,.3),(.2,3.4,.2))],MB,'trebuchet',.02),(-12.5,31,H0(-12.5,31)),(0,.10,.5),1.7)
for (x,y,c) in ((14,9,.3),(-16,4,-.4),(4,38,0),(-24,20,.2)): objet(boites([bx((i*.34,rnd.uniform(-.05,.05),1.1),(.13,.13,1.4+rnd.uniform(-.3,.2)),rot(-.35,rnd.uniform(-.08,.08),0)) for i in range(-9,9) if rnd.random()<.85],MB,'palissade',.03),(x,y,H0(x,y)-.3),(0,0,c))
for _ in range(60): x,y=rnd.uniform(-30,30),rnd.uniform(-14,45); objet(kit('bouclier normand',1.2) if rnd.random()<.35 else R_ if rnd.random()<.15 else boites([bx((0,0,0),(.7,.05,.03))],MB,'planche',.01),(x,y,H0(x,y)+.1),(1.45,rnd.uniform(-.2,.2),rnd.uniform(0,6)))
