# matières nouvelles de la chambre (dessinées ici) : damas aux lunes et papillons, dorure ancienne, courtepointe, fourrure
import numpy as np,cv2,math
from PIL import Image
K='/home/claude/depot/assets/La chambre de la reine/'; N=1024; SS=2; M=N*SS; R=np.random.RandomState(7)
def bruit(f,g=0):   # bruit doux qui se répète
    r=np.random.RandomState(g); s=np.zeros((N,N),np.float32); a=1.
    for k in range(4):
        n=max(2,int(f*2**k)); q=r.rand(n,n).astype(np.float32); q=np.pad(q,2,mode='wrap'); e=cv2.resize(q,None,fx=N/n,fy=N/n,interpolation=cv2.INTER_CUBIC); o=int(2*N/n); s+=a*e[o:o+N,o:o+N]; a*=.55
    s-=s.min(); return s/s.max()
def relief(h,f,nom):   # hauteur -> carte de normales
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*f; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*f; n=np.stack([-gx,gy,np.ones_like(h)],2); n/=np.linalg.norm(n,axis=2,keepdims=True); Image.fromarray(((n*.5+.5)*255).astype(np.uint8)).save(K+nom+' relief.webp',quality=88)
def ecrire(c,nom): Image.fromarray(np.clip(c*255,0,255).astype(np.uint8)).save(K+nom+'.webp',quality=90)
def bez(P,n=26): 
    t=np.linspace(0,1,n)[:,None]; P=np.array(P,float); return (1-t)**3*P[0]+3*(1-t)**2*t*P[1]+3*(1-t)*t*t*P[2]+t**3*P[3]
F=np.zeros((M,M),np.uint8); O=np.zeros((M,M),np.uint8)   # aplats, puis filets d'or
def pour(C,cx,cy,e,f):
    for dx in (-1,0,1):
        for dy in (-1,0,1): f((np.asarray(C)*e+[cx+dx,cy+dy])*M)
def aplat(C,cx,cy,e,v=255,I=None): pour(C,cx,cy,e,lambda q:cv2.fillPoly(F if I is None else I,[np.round(q*16).astype(np.int32)],v,cv2.LINE_AA,4))
def filet(C,cx,cy,e,w,I=None): pour(C,cx,cy,e,lambda q:cv2.polylines(O if I is None else I,[np.round(q*16).astype(np.int32)],False,255,max(1,int(w*M)),cv2.LINE_AA,4))
def feuille(x,y,a,l,w): 
    A=bez([(0,0),(l*.25,w),(l*.75,w*.8),(l,0)]); B=bez([(l,0),(l*.75,-w*.8),(l*.25,-w),(0,0)]); C=np.r_[A,B]; c,s=math.cos(a),math.sin(a); Q=lambda P:np.c_[x+P[:,0]*c-P[:,1]*s,y+P[:,0]*s+P[:,1]*c]; return Q(C),Q(np.array([[l*.08,0],[l*.5,w*.08],[l*.9,0]]))
def motif(cx,cy,e):
    for s in (-1,1):   # les grandes feuilles d'acanthe, de chaque côté
        P=bez([(0,.30),(s*.20,.26),(s*.30,.05),(s*.17,-.16)],15)
        for i in range(1,14):
            q=P[i]; d=P[min(14,i+1)]-P[i-1]; a=math.atan2(d[1],d[0]); l=.115*math.sin(math.pi*(i+1)/16)+.02
            for t in (-1,1): C,L=feuille(q[0],q[1],a+t*1.0,l*(1.15 if t*s<0 else .85),l*.26); aplat(C,cx,cy,e); 
            if i%2==0: filet(L,cx,cy,e,.0014)
        filet(P,cx,cy,e,.0035); C=bez([(s*.17,-.16),(s*.12,-.25),(s*.02,-.24),(s*.045,-.17)]); filet(C,cx,cy,e,.0035)
    for i in range(9):   # la fleur
        a=-math.pi/2+(i-4)*.36; l=.17-.010*abs(i-4); C,L=feuille(.0,.06,a,l,.036); aplat(C,cx,cy,e); filet(np.r_[C,C[:1]],cx,cy,e,.0022); filet(L,cx,cy,e,.0014)
    t=np.linspace(0,2*math.pi,40); aplat(np.c_[.034*np.cos(t),.066+.034*np.sin(t)],cx,cy,e); filet(np.c_[.034*np.cos(t),.066+.034*np.sin(t)],cx,cy,e,.0026)
    # le croissant au-dessus, trois étoiles
    a=np.linspace(-.35,math.pi+.35,40); b=a[::-1]; C=np.r_[np.c_[.060*np.cos(a),-.215+.060*np.sin(a)],np.c_[.058*np.cos(b)*.93,-.240+.052*np.sin(b)]]; aplat(C,cx,cy,e,255,O)
    for x,y,r in ((0,-.255,.016),(-.075,-.29,.010),(.075,-.29,.010)):
        S=np.array([[x+(r if k%2==0 else r*.4)*math.cos(k*math.pi/5-math.pi/2),y+(r if k%2==0 else r*.4)*math.sin(k*math.pi/5-math.pi/2)] for k in range(10)]); aplat(S,cx,cy,e,255,O)
    for s in (-1,1):   # culot
        C,L=feuille(0,.31,math.pi/2+s*.55,.11,.026); aplat(C,cx,cy,e); C,L=feuille(0,.30,math.pi/2,.13,.022); aplat(C,cx,cy,e); filet(L,cx,cy,e,.0014)
def papillon(cx,cy,e):
    for s in (-1,1):
        for (a,l,w) in ((-.75,.105,.040),(.65,.072,.030)):
            C,L=feuille(0,0,a if s>0 else math.pi-a,l,w); aplat(C,cx,cy,e); filet(np.r_[C,C[:1]],cx,cy,e,.0024)
        filet(bez([(0,-.02),(s*.01,-.05),(s*.03,-.07),(s*.045,-.075)]),cx,cy,e,.0018)
    filet(np.array([[0,-.03],[0,.05]]),cx,cy,e,.006)
for cx,cy in ((.25,.27),(.75,.77)): motif(cx,cy,.62)
for cx,cy in ((.75,.27),(.25,.77)): papillon(cx,cy,.95)
y=np.linspace(0,1,120)   # le treillis en ogive
for k in (0,1):
    for s in (-1,1): C=np.c_[.5*k+s*(.25+.0*y)-s*.235*np.cos(2*math.pi*(y-.27)+math.pi*k)*1.0*.98,y]; filet(C,0,0,1,.0028); filet(C+[s*.012,0],0,0,1,.0012)
F=cv2.resize(F,(N,N),interpolation=cv2.INTER_AREA).astype(np.float32)/255; O=cv2.resize(O,(N,N),interpolation=cv2.INTER_AREA).astype(np.float32)/255
yy,xx=np.mgrid[0:N,0:N].astype(np.float32); soie=.5+.5*np.sin(yy*2*math.pi/4); soie2=.5+.5*np.sin(xx*2*math.pi/4); g=bruit(6,1)
fond=np.array([.360,.165,.255]); mo=np.array([.560,.300,.370]); od=np.array([.86,.66,.36])
c=fond*(.88+.10*soie[...,None]+.10*(g[...,None]-.5)); c=c*(1-F[...,None])+F[...,None]*mo*(.90+.14*soie2[...,None]+.10*(g[...,None]-.5)); c=c*(1-O[...,None])+O[...,None]*od*(.85+.35*(bruit(40,2)[...,None]-.35)); ecrire(c,'damas'); relief(F*.8+O*1.0+.10*soie*(1-F)+.10*soie2*F,1.1,'damas')
# dorure ancienne : feuille d'or patinée, à peine rayée
g=bruit(5,3); g2=bruit(24,4); g3=bruit(120,5); c=np.array([.90,.665,.335])*(.80+.26*g[...,None]+.10*(g2[...,None]-.5)); u=np.clip((g2*.6+g*.4-.66)*5,0,1)[...,None]; c=c*(1-.45*u)+np.array([.36,.20,.10])*.45*u; c*=(.95+.10*g3[...,None]); ecrire(c,'dorure'); relief(g2*1.2+g3*.5,1.0,'dorure')
# courtepointe : satin matelassé en losanges, un bouton à chaque croisement
n=6; a=(xx/N*n+yy/N*n)%1; b=(xx/N*n-yy/N*n)%1; h=np.clip(np.minimum(np.minimum(a,1-a),np.minimum(b,1-b))*2,0,1)**.55; d=np.hypot(np.minimum(a,1-a),np.minimum(b,1-b)); bt=np.clip(1-d/.085,0,1)**.5; c=np.array([.93,.87,.80])*(.62+.40*h[...,None])*(.96+.08*(bruit(60,6)[...,None]-.5)); c=c*(1-(bt>.05)[...,None]*.6)+np.array([.80,.58,.30])*(bt>.05)[...,None]*.6; ecrire(c,'courtepointe'); relief(h*9+bt*3,1.0,'courtepointe')
# fourrure claire
s=np.zeros((N,N),np.float32); r=np.random.RandomState(9)
for i in range(26000):
    x0,y0=r.rand(2)*N; an=r.normal(1.2,.5); l=r.uniform(16,42); p=np.array([[x0,y0],[x0+l*.5*math.cos(an),y0+l*.5*math.sin(an)],[x0+l*math.cos(an+.4),y0+l*math.sin(an+.4)]]); v=float(r.uniform(.35,1))
    for dx in (0,-N): 
        for dy in (0,-N): cv2.polylines(s,[np.round(p+[dx,dy]).astype(np.int32)],False,v,2,cv2.LINE_AA)
c=np.array([.95,.90,.84])*(.50+.52*s[...,None]); ecrire(c,'fourrure'); relief(cv2.GaussianBlur(s,(0,0),1),2.0,'fourrure')
W=np.hstack([cv2.resize(cv2.imread(K+q+'.webp'),(512,512),interpolation=cv2.INTER_AREA) for q in ('damas','dorure','courtepointe','fourrure')]); cv2.imwrite('/tmp/lec/ma.jpg',W)
