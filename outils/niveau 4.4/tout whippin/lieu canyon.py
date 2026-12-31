# le canyon des fleurs : terrasses, maisons accrochées, viaduc du petit train, cascade
camera((-3,-52,15),(2.5,20,14.5),27); ciel(None,None,1.0,HD+'kloofendal_48d_partly_cloudy_puresky_2k.hdr',20); soleil(222,38,5.4,(1,.82,.58),.8); brume(28,170); EXPO=.05
RC=matiere('falaise',T+'tex roche claire.webp',9.,(1.35,1.0,.74),1.5,.92,F+'sol mousse.webp',(.55,1.0),(.8,1.05,.5),2.6,grand=.4,calme=.35,moyen=(.45,.33,.24))
def paroi(s,x0,am,g,yy0=-34,yy1=120,hh=46):
    def f(u,v):
        y=yy0+(yy1-yy0)*u; z=-14+hh*v+14*v; te=np.floor(v*6)/6; fr=v*6-np.floor(v*6); t=te+np.where(fr<.62,0,(fr-.62)/.38)/6; b=np.stack([y,z,y*0+g],1); x=x0+am*np.sin(y*.045+g)+ (t*22)+3.6*fbm(b*.055,5,.55,True)+1.1*fbm(b*.21+5,4); return np.stack([s*x,y,z],1)
    V,Q,U=grille(420,260,f); return objet(maille('paroi',V,Q if s>0 else Q[:,::-1],RC,True)),f
oD,fD=paroi(1,15,5,1.); oG,fG=paroi(-1,17,6,7.)
objet(maille('riviere',[(-40,-60,-12),(40,-60,-12),(40,170,-12),(-40,170,-12)],[(0,1,2,3)],eau('riviere',(.02,.13,.13),.05,2.2,.5),False)); terrain(lambda x,y:-13.2+2.6*fbm(np.stack([x*.09,y*.09,x*0],1),4)+np.maximum(np.abs(x)-10,0)*.30,-40,40,-60,170,200,400,RC)
# un fond de falaise et une grande cascade
def fo(u,v): x=-70+140*u; z=-14+60*v; b=np.stack([x,z,x*0],1); return np.stack([x,118+6*fbm(b*.05,5,.55,True)-10*v*0,z-8*np.exp(-((x-2)/16)**2)*v],1)
V,Q,U=grille(200,120,fo); objet(maille('fond',V,Q,RC,True)); objet(maille('nappe',*(lambda V,Q,U:(V,Q,matchute(serre=1.6,dens=.75,bri=.35),True,U*np.array([14,60])))(*grille(40,60,lambda u,v:np.stack([-3+12*u+.6*np.sin(v*9),106-3*np.sin(v*1.5),-12+50*v],1)))))
# le viaduc
VB=matiere('viaduc',PT+'medieval_blocks_02/medieval_blocks_02_diff_2k.jpg',3.,(1.35,1.1,.85),1.,.9,grand=.25); L=[]; yv=26; zv=15.5
for i in range(-6,7):
    x=i*7.2; L.append(bx((x,yv,(zv-14)/2-3),(.95,1.5,(zv+14)/2-1.4))); L+=[bx((x+3.6+math.cos(a)*2.95,yv,zv-4.0+math.sin(a)*2.95),(.42,1.35,.42),rot(0,-a,0)) for a in np.linspace(0,math.pi,14)]
    L.append(bx((x+3.6,yv,zv-.45),(3.62,1.5,.5)))
    L+=[bx((x+3.6+s*2.55,yv,zv-1.7),(1.1,1.35,.9)) for s in (-1,1)]
L+=[bx((0,yv+s*1.45,zv+.30),(46,.12,.30)) for s in (-1,1)]; objet(boites(L,VB,'viaduc',.02)); objet(boites([bx((x,yv,zv+.10),(.09,.85,.05)) for x in np.arange(-44,44,.6)],MB,'traverses',.005)); objet(boites([bx((0,yv+s*.45,zv+.2),(45,.035,.05)) for s in (-1,1)],uni('rail',(.25,.23,.22),.35),'rails'))
q=[FR(x,yv-0,zv+.25) for x in (-30,30)]; json.dump(dict(rail=[[round(p.x,4),round(1-p.y,4),round(p.z,2)] for p in q]),open(sortie[:-4]+'.json','w'))
# les maisons sur les terrasses, chacune sur son socle
HM_=[maison(rnd.choice([4.6,5.2,5.8]),4.6,1+i%3,*PAL[(i*5+1)%8],pignon=i%2==0,g=60+i,volet=VOL[i%5],boutique=False) for i in range(9)]; SK=[]; PL=[]
bpy.context.view_layer.update()
for s,o,f in ((1,oD,fD),(-1,oG,fG)):
    for te in range(1,6):
        y=-20+te*3.
        while y<100:
            v=(te+.02)/6; v2=(te+.40)/6; yy=(y+34)/154; p=f(np.array([yy]),np.array([v2]))[0]; z=p[2]; x=p[0]
            if rnd.random()<.72 and not(abs(y-yv)<5 and abs(z-zv)<7):
                me=rnd.choice(HM_); e=rnd.uniform(.85,1.05); xx=x-s*1.2; objet(me,(xx,y,z),(0,0,-s*math.pi/2+s*rnd.uniform(.25,.75)),e); SK.append(bx((xx+s*1.,y,z-2.6),(3.4,3.1,2.6),rot(0,0,rnd.uniform(-.2,.2)))); PL.append((xx-s*3.1,y,z,s))
            y+=rnd.uniform(6.2,10.5)
objet(boites(SK,VB,'socles',.05))
# les fleurs : grappes accrochées partout, glycines qui pendent
def grappe(c,n=240,r=.9,h=.55): return fusion(touffe(r,r,h,n,[FE,FE,FL[c],FL[c],FL[(c+4)%6]],.085))
GR=[grappe(c) for c in range(6)]; GP=[fusion(touffe(.8,.3,1.9,330,[FE,FL[c],FL[c],FL[(c+1)%6]],.08)) for c in (3,4,0,2)]
for _ in range(1500):
    s,f=(1,fD) if rnd.random()<.5 else (-1,fG); u=rnd.random()**1.35; v=rnd.uniform(.16,.98); p=f(np.array([u]),np.array([v]))[0]
    if p[2]<-9: continue
    e=rnd.uniform(.7,1.9)*(1+u*1.1); objet(rnd.choice(GR),(p[0]-s*.2,p[1],p[2]),(rnd.uniform(-.3,.3),-s*rnd.uniform(.3,1.),rnd.uniform(0,6)),e)
for (x,y,z,s) in PL: [objet(rnd.choice(GP),(x+rnd.uniform(-.6,.6),y+rnd.uniform(-3,3),z-1.7),(0,0,rnd.uniform(0,6)),rnd.uniform(.8,1.3)) for _ in range(3)]
for _ in range(220):
    s,f=(1,fD) if rnd.random()<.5 else (-1,fG); u=rnd.random(); v=rnd.uniform(.3,.98); p=f(np.array([u]),np.array([v]))[0]; carte(rnd.choice([F+'buisson %02d.webp'%i for i in (3,5,6,7)]+[R+'cerisier %d.webp'%i for i in (1,3,5)]+[F+'arbuste 01.webp']),p[0]-s*.3,p[1],p[2]-.2,rnd.uniform(2.2,5.5))
# premier plan : un balcon fleuri à gauche, une arche de fleurs
[objet(rnd.choice(GR),(-13.5+rnd.uniform(-3,3.4),-41+rnd.uniform(-2,2),6.8+rnd.uniform(-.7,.7)),(0,0,rnd.uniform(0,6)),rnd.uniform(.7,1.2)) for _ in range(46)]
[objet(rnd.choice(GP),(10.5+rnd.uniform(-1.6,3.5),-41+rnd.uniform(-1,1),22.6+rnd.uniform(-1.5,1.5)),(0,0,rnd.uniform(0,6)),rnd.uniform(.7,1.1)) for _ in range(26)]
