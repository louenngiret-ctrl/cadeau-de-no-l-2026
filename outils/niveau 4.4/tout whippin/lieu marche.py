# la grand-rue un jour de marché, à hauteur d'yeux
camera((-.6,-13.5,2.15),(.35,8,2.9),27); ciel(None,None,1.0,HD+'kloofendal_48d_partly_cloudy_puresky_2k.hdr',150); soleil(228,47,5.2,(1,.86,.66),.8); brume(14,75)
axe=lambda y:.035*np.maximum(y-6,0)**1.5   # la rue tourne au fond
terrain(lambda x,y:.05*fbm(np.stack([x*.5,y*.5,x*0],1),3)-.10*np.exp(-((x-axe(y))/.5)**2),-22,26,-18,60,300,360,pave())
H=[maison(rnd.choice([5.2,5.8,6.4]),6.5,2 if i%4==3 else 3,*PAL[i%8],pignon=i%3!=2,g=i+3,volet=VOL[i%5]) for i in range(8)]
y=-10.5; i=0
while y<52:
    for s in (-1,1): k=(i*3+(s>0)*4)%8; me=H[k]; w=5.6+ (k%3)*.35; o=objet(me,(float(axe(np.array([y+w/2]))[0])+s*(9.6+rnd.uniform(-.25,.35)),y+w/2+(1.6 if s>0 else 0),0),(0,0,-s*math.pi/2-(.0525*max(y-6,0)**.5 if y>6 else 0)),(1,1,rnd.uniform(.94,1.1)))
    y+=6.15; i+=1
# le beffroi au bout de la rue
bx0=float(axe(np.array([46.]))[0])-6; mt=matiere('beffroi',C+'mur médiéval.webp',3.2,(1.5,1.32,1.1),1.,.9,obj=True); objet(boites([bx((0,0,11),(3.,3.,11)),bx((0,0,22.4),(3.4,3.4,.4))],mt,'beffroi'),(bx0,50,0)); objet(tour_([(4.3,0),(3.1,2.6),(1.1,7.4),(.0,10.5)],tuiles((.12,.17,.24)),4),(bx0,50,22.8),(0,0,math.pi/4)); objet(cylindre(1.35,1.35,.1,uni('cadran',(.92,.86,.70),.5,(1,.9,.7,.4))),(bx0,46.9,18.6),(math.pi/2,0,0)); objet(boites([bx((0,0,.45),(.06,.03,.5)),bx((.35,0,.0),(.38,.03,.05))],uni('aiguilles',(.03,.02,.02))),(bx0,46.75,18.6))
# les étals des deux côtés
E_=[(-5.3,-5.6,1.22,3.3),(-5.5,-1.4,1.40,3.2),(-5.4,3.0,1.5,3.4),(-5.0,7.6,1.45,3.2),(-4.4,12.2,1.35,3.2),(-3.0,17,1.2,3.2),(5.5,-4.6,-1.32,3.3),(5.7,-.2,-1.45,3.4),(5.8,4.4,-1.5,3.2),(6.4,9.2,-1.6,3.2),(7.2,14.,-1.7,3.2),(8.6,19,-1.8,3.2)]; CO=[((.70,.10,.09),(.92,.88,.78)),((.12,.30,.46),(.92,.88,.78)),((.86,.58,.12),(.80,.22,.10)),((.14,.38,.24),(.90,.86,.72)),((.46,.16,.42),(.92,.80,.62)),((.90,.86,.76),(.16,.36,.40))]
for i,(x,y,c,l) in enumerate(E_): etal(Matrix.Translation((x,y,0))@Matrix.Rotation(c,4,'Z'),l,i,*CO[(i*5)%6],genre='ftpfetpffetf'[i])
for (x,y,n,h) in [(-3.35,-8.2,'tonneau de vin',1.0),(-4.2,-8.6,'tonneau de vin',1.0),(3.6,-7.6,'caisse de vivres',.7),(4.4,-7.9,'grand panier',.75),(3.9,-6.9,'pot de grès',.55),(-3.4,1.0,'panier d osier',.42),(3.7,2.3,'seau de bois',.42),(-3.2,5.4,'tabouret',.45),(4.0,6.8,'bidon à lait',.6)]: objet(kit(n,h),(x,y,0),(0,0,rnd.uniform(0,6)))
LC=[(1,.42,.10),(.90,.10,.06),(1,.66,.16),(.10,.42,.60)]
for y in (-3.5,2.5,9,16,24): a=float(axe(np.array([y]))[0]); guirlande((a-6.3,y,6.0+rnd.uniform(-.3,.4)),(a+6.3,y+1.5,6.2+rnd.uniform(-.3,.4)),1.0,15,LC,.13)
# fanions
for y in (-.5,6,13): a=float(axe(np.array([y]))[0]); [objet(maille('fanion',[(-.17,0,0),(.17,0,0),(0,0,-.42)],[(0,1,2)],uni('fan%d'%(i%4),[(.75,.12,.10),(.92,.72,.16),(.12,.34,.46),(.90,.86,.78)][i%4],.9,None,.45,.1),False),(a-6+i*.62,y,7.6-1.3*4*(i/19.)*(1-i/19.))) for i in range(20)]
for i in range(7): x=rnd.uniform(-2.4,2.6); y=rnd.uniform(-9,14); objet(fruit(i%7),(x,y,.05),(0,0,0),.06)
EXPO=.5
