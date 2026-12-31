# au-dessus de la forêt, la nuit : cimes, mer de nuages, lune énorme (ajoutée à la finition)
camera((0,-40,25),(0,40,26.5),27); ciel((.03,.06,.16),(.14,.20,.36),.9); l=bpy.data.lights.new('lune','SUN'); l.energy=2.6; l.color=(.60,.74,1.); l.angle=math.radians(1); o=bpy.data.objects.new('lune',l); o.rotation_euler=Vector((.25,.75,.42)).to_track_quat('Z','Y').to_euler(); COL.objects.link(o); brume(20,230); EXPO=.7
def H_(x,y): b=np.stack([x,y,x*0],1); return 7*fbm(b*.018+5,4)+np.clip((y-60)/160,0,1)*16*(.4+.9*fbm(b*.012+9,3))
H0=lambda x,y:float(H_(np.array([float(x)]),np.array([float(y)]))[0])
terrain(H_,-230,230,-40,330,300,300,uni('sol',(.02,.035,.03),.95))
def sapin(g):
    r=random.Random(g); h=r.uniform(9,14); V=[];Q=[]; n=11
    L=[bx((0,0,h*.45),(.16,.16,h*.5))]
    for j in range(30):
        t=j/29; z=h*(.12+.88*t); R_=h*.23*(1-t)**.85+.12; m=int(22+44*(1-t))
        for i in range(m): a=r.uniform(0,6.28); q=R_*r.uniform(.55,1.08); L.append(bx((math.cos(a)*q*.55,math.sin(a)*q*.55,z-q*.20),(q*.55,.045+.040*q,.018),rot(r.uniform(-.3,.3),.38+r.uniform(-.1,.12),0)@rot(0,0,0) if 0 else np.array(rot(0,0,a))@np.array(rot(r.uniform(-.35,.35),.40+r.uniform(-.1,.14),0))))
    return boites(L,uni('sapin',(.022,.055,.040),.85,None,.15,.6),'sapin',.012)
SA=[sapin(i) for i in range(6)]; n=0
for i in range(6200):
    y=-22+300*rnd.random()**1.15; x=(y+42)*rnd.uniform(-.86,.86); z=H0(x,y)
    if y<-4 and z>9: continue
    objet(SA[i%6],(x,y,z-.4),(rnd.gauss(0,.03),rnd.gauss(0,.03),rnd.uniform(0,6)),rnd.uniform(.75,1.35))
# une tour isolée, une fenêtre allumée
mt=matiere('tour',PT+'medieval_blocks_02/medieval_blocks_02_diff_2k.jpg',2.6,(.9,.9,1.),1.,.9,obj=True); x,y=21,52; z=H0(x,y); objet(cylindre(2.6,2.2,25,mt,28),(x,y,z)); objet(cylindre(2.9,2.9,2.8,mt,28),(x,y,z+24)); objet(tour_([(3.6,0),(2.2,3.4),(.9,7.5),(0,11.5)],tuiles((.05,.06,.10)),28),(x,y,z+26.6)); objet(boites([bx((x-1.0,y-2.72,z+25.3),(.45,.2,.75)),bx((x+.9,y-2.75,z+25.3),(.45,.2,.75)),bx((x-.2,y-2.35,z+17),(.3,.2,.6))],uni('fen',(.2,.1,.03),.3,(1,.55,.16,9))),(0,0,0))
