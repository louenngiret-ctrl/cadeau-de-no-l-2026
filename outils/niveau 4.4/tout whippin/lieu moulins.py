# les moulins : collines de blé, chemin, charrette, grand ciel
camera((-6.,-25.5,3.9),(4.5,16,6.6),27); ciel(None,None,1.0,HD+'wasteland_clouds_puresky_2k.hdr',200); soleil(236,24,5.0,(1,.80,.55),.9); brume(30,190); EXPO=-.15
def H_(x,y): b=np.stack([x,y,x*0],1); return 5.5*fbm(b*.016+9,3)+.10*fbm(b*.3,3)+7.5*np.exp(-(((x-16)/20)**2+((y-34)/17)**2))+5.*np.exp(-(((x+34)/19)**2+((y-52)/18)**2))+6.*np.exp(-(((x-47)/22)**2+((y-78)/20)**2))+np.maximum(y-70,0)*.05-2.5*np.exp(-((y+20)/18)**2)
def H0(x,y): return float(H_(np.array([float(x)]),np.array([float(y)]))[0])
CH=lambda y:-3+.0*y+9.5*np.sin(y*.052+.1)*np.clip((y+30)/40,0,1)
def cl_(V):
    x,y=V[:,0],V[:,1]; d=np.abs(x-CH(y)); n=fbm(np.stack([x*.5,y*.5,x*0],1),4); ch=np.clip(1.5-d/1.1+n*.6,0,1)*(y<42); gx=np.floor((x*.8+y*.5+6*fbm(np.stack([x*.02,y*.02,x*0],1),2))/21); gy=np.floor((y*.8-x*.4)/19); h=(np.sin(gx*127.1+gy*311.7)*43758.5)%1
    bl=np.where((np.hypot(x-16,y-34)<17)|(np.hypot(x+34,y-52)<14)|(np.hypot(x-47,y-78)<15),0,(h<.55)*1.); return np.stack([ch,bl,np.abs(h)],1)
ms=Mat('sol'); ca=ms.n('VertexColor',layer_name='c'); sx=ms.n('SeparateColor'); ms.l(ca.outputs[0],sx.inputs[0]); he=mel(ms,1,tri(ms,R+'herbe sol.webp',2.6),(.95,1.0,.60),'MULTIPLY'); bl=mel(ms,1,tri(ms,T+'tex herbe seche.webp',2.8),(1.9,1.45,.62),'MULTIPLY'); c=mel(ms,sx.outputs[1],he,bl); c=mel(ms,sx.outputs[0],c,mel(ms,1,tri(ms,T+'tex sable.webp',2.),(1.2,.98,.72),'MULTIPLY')); p=ms.n('BsdfPrincipled',i_Roughness=.95); ms.l(c,p.inputs[0]); ms.l(p.outputs[0],ms.out.inputs[0])
terrain(H_,-120,150,-32,210,560,520,ms.m,cl_)
# le blé debout, par touffes, là où il est semé ; de l'herbe et des coquelicots ailleurs
BL=[herbe(matherbe('ble',(.42,.27,.07),(.70,.50,.16),.5),900,.95,1.5,.011,True) for _ in range(4)]; HB=[herbe(matherbe('pre',(.09,.16,.03),(.24,.30,.07),.5),1100,.34,1.5,.010,True) for _ in range(4)]; nt=0
for _ in range(17000):
    y=-25+75*rnd.random()**1.6; x=-7+(y+27)*rnd.uniform(-.85,1.0)+rnd.uniform(-3,3); c=cl_(np.array([[x,y,0.]]))[0]
    if c[0]>.02 or abs(x-CH(np.array([y]))[0])<2.1: continue
    objet(rnd.choice(BL if c[1]>.5 else HB),(x,y,H0(x,y)-.05),(0,0,rnd.uniform(0,6)),(1,1,rnd.uniform(.8,1.2)))
CO=boites([bx((math.cos(a)*.05,math.sin(a)*.05,.0),(.045,.03,.02),rot(.3,-.5,a)) for a in np.linspace(0,6.28,6)],FL[0],'coq'); TG=boites([bx((0,0,-.22),(.006,.006,.22))],FE,'tige')
for _ in range(1500):
    y=-24+34*rnd.random()**1.4; x=-7+(y+27)*rnd.uniform(-.8,.95); 
    if abs(x-CH(np.array([y]))[0])<1.4: continue
    z=H0(x,y)+rnd.uniform(.45,.85); e=rnd.uniform(.9,1.5); objet(CO,(x,y,z),(rnd.uniform(-.5,.5),rnd.uniform(-.5,.5),0),e); objet(TG,(x,y,z),(0,0,0),e)
# les moulins ; leurs ailes sont animées dans le jeu (axes écrits dans moulins.json)
MU=matiere('chaux',PT+'medieval_blocks_02/medieval_blocks_02_diff_2k.jpg',2.6,(1.9,1.75,1.5),.8,.95,obj=True,grand=.2,calme=.35,moyen=(.6,.55,.47)); AX=[]
def moulin(x,y,cap,e,coul):
    z=H0(x,y)-.3; Mm=Matrix.Translation((x,y,z))@Matrix.Rotation(cap,4,'Z')@Matrix.Scale(e,4); L=[(3.0-.115*i,i*.9) for i in range(9)]; poser(Mm,tour_(L,MU),(0,0,0)); poser(Mm,tour_([(2.32,0),(2.45,.12),(2.2,.75),(1.55,1.75),(.65,2.55),(0,2.8)],tuiles(coul)),(0,0,7.15)); poser(Mm,boites([bx((0,-2.3,8.35),(.13,.75,.13)),bx((0,-2.86,1.15),(.62,.1,1.2)),bx((-.72,-2.88,1.2),(.1,.14,1.3)),bx((.72,-2.88,1.2),(.1,.14,1.3)),bx((0,-2.88,2.5),(.85,.16,.12))],MB,'bois',.01),(0,0,0))
    poser(Mm,boites([bx((dx,-2.62+.10*(zz-3.4)/1.,zz),(.30,.08,.42)) for dx,zz in ((-.85,3.9),(.75,5.6))],VC,'f'),(0,0,0)); poser(Mm,boites([bx((dx,-2.70+.10*(zz-3.4),zz-.5),(.42,.14,.06)) for dx,zz in ((-.85,3.9),(.75,5.6))],MB,'a'),(0,0,0))
    q=Mm@Vector((0,-3.1,8.35)); s=FR(*q); t=FR(*(q+Vector((0,0,1)))); AX.append([round(s.x,4),round(1-s.y,4),round((t.y-s.y)*5.6*e,4),round(s.z,2),cap])
moulin(14,31,-.42,1.15,(.30,.12,.06)); moulin(-30,50,.22,1.1,(.15,.17,.20)); moulin(47,78,-.55,1.25,(.36,.16,.07)); json.dump(AX,open(sortie[:-4]+'.json','w'))
me=maison(6,5,1,(.90,.84,.70),(.42,.15,.06),pignon=False,g=41,he=2.8,boutique=False); objet(me,(24.5,28,H0(24.5,28)-.2),(0,0,-.35))
# la charrette de foin sur le chemin, les clôtures
def roue(r=.62): L=[bx((0,math.cos(a)*r,math.sin(a)*r),(.05,.17,.05),rot(a+math.pi/2,0,0)) for a in np.linspace(0,6.28,16,False)]+[bx((0,0,0),(.03,r,.03),rot(a)) for a in np.linspace(0,math.pi,5,False)]+[bx((0,0,0),(.12,.10,.10))]; return boites(L,MB,'roue',.004)
cy=-4.5; cx=float(CH(np.array([cy]))[0]); Mc=Matrix.Translation((cx+.3,cy,H0(cx,cy)))@Matrix.Rotation(-.42,4,'Z'); [poser(Mc,roue(),(s*.95,yy,.60)) for s in (-1,1) for yy in (-.95,.95)]; poser(Mc,boites([bx((0,0,.86),(.80,1.7,.05))]+[bx((s*.86,0,1.15),(.03,1.7,.05),rot(0,s*.25,0)) for s in (-1,1)]+[bx((s*.92,q,1.12),(.03,.035,.34),rot(0,s*.25,0)) for s in (-1,1) for q in np.linspace(-1.6,1.6,7)]+[bx((s*.45,-2.7,.72),(.04,1.1,.04),rot(.10)) for s in (-1,1)],MB2,'caisse',.006),(0,0,0)); FO_=herbe(matherbe('foin',(.45,.30,.09),(.72,.52,.20),.4),2600,.55,1.6,.012,True); [poser(Mc,FO_,(rnd.uniform(-.35,.35),rnd.uniform(-1.1,1.1),.90+rnd.uniform(0,.55)),rnd.uniform(0,6),rnd.uniform(.55,.85),rnd.uniform(-.8,.8)) for _ in range(15)]
L=[]; 
for k in range(34):
    y=-24+k*1.9; x=float(CH(np.array([y]))[0])+3.4; x2=float(CH(np.array([y+1.9]))[0])+3.4; L.append(bx((x,y,H0(x,y)+.45),(.06,.06,.62),rot(rnd.uniform(-.07,.07),rnd.uniform(-.07,.07),0)))
    for zz in (.45,.85): a=(H0(x,y)+H0(x2,y+1.9))/2; L.append(bx(((x+x2)/2,y+.95,a+zz),(.035,1.0*math.hypot(1,(x2-x)/1.9),.04),rot(math.atan2(H0(x2,y+1.9)-H0(x,y),1.9),0,-math.atan2(x2-x,1.9))))
objet(boites(L,MB2,'cloture',.01))
for _ in range(60):
    x,y=rnd.uniform(-90,130),rnd.uniform(40,150); a=rnd.choice([F+'arbre loin %02d.webp'%i for i in (2,3,5,7,9)]+[F+'arbuste %02d.webp'%i for i in (1,2,5)]); carte(a,x,y,H0(x,y)-.2,rnd.uniform(5,9),teinte=(.9,.95,.7))
