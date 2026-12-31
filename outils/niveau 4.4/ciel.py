# Ciel du monde des souvenirs, 2e version : espace profond, nébuleuse bleue du côté de la Lune et dorée du côté du Soleil, clarté basse à l'horizon (les étoiles sont des points à part)
import numpy as np,cv2,sys
from planetes import fbm,rid,ss
W,H=2048,1024; O='/home/claude/depot/assets/Le monde des souvenirs/'
S=np.array([.72,.44,-.54]); S/=np.linalg.norm(S)
lon=(np.arange(W)+.5)/W*2*np.pi-np.pi; lat=np.pi/2-(np.arange(H)+.5)/H*np.pi; lon,lat=np.meshgrid(lon,lat); P=np.stack([np.cos(lat)*np.sin(lon),np.sin(lat),-np.cos(lat)*np.cos(lon)],-1).astype('f4')
y=P[...,1]; an=np.arccos(np.clip((P*S).sum(-1),-1,1)); C=lambda *a:np.array(a,'f4')
def add(c,m,col): return c+m[...,None]*col
c=np.zeros((H,W,3),'f4')+C(.0045,.0062,.0150); c=add(c,np.exp(-np.clip(y,0,1)*3.2),C(.010,.015,.036))
# grande nébuleuse, en arche au-dessus du temple (devant = -z)
w=np.stack([fbm(P,1.7,5,1),fbm(P,1.7,5,9),fbm(P,1.7,5,17)],-1)-.5; w2=np.stack([fbm(P,4.3,4,31),fbm(P,4.3,4,39),fbm(P,4.3,4,47)],-1)-.5; Q=P+w*.95+w2*.16
n1=fbm(Q,2.5,8,3); n2=fbm(Q+w2*.3,5.6,7,8); f=rid(Q,3.4,7,21); g=fbm(P,1.1,4,60)
ax=C(.30,.80,.52); ax/=np.linalg.norm(ax); d=(P*ax).sum(-1)+.30*(g-.5); bande=np.exp(-(np.abs(d)/.42)**2.2)
devant=ss(-.35,.75,-P[...,2]); masse=bande*(.35+.65*devant)*ss(-.03,.16,y)
dens=ss(.40,.80,n1*.72+n2*.34)*masse; coeur=ss(.58,.86,n1*.7+n2*.36)*masse; fil=ss(.62,.93,f)*masse*ss(.35,.6,n1)
az=np.arctan2(P[...,0],-P[...,2])+.35*(g-.5)+.5*w[...,0]; cote=ss(-.55,.60,az)      # 0 : Lune (bleu), 1 : Soleil (or)
froid,chaud=C(.040,.150,.340),C(.330,.135,.060); vio=C(.135,.040,.215); rose=C(.36,.10,.17)
col=froid*(1-cote)[...,None]+chaud*cote[...,None]; mi=np.exp(-((cote-.5)/.24)**2)[...,None]; col=col*(1-mi*.75)+vio*mi*.95
c+=dens[...,None]*col*1.15; c+=coeur[...,None]*(C(.20,.50,.80)*(1-cote)[...,None]+C(.95,.52,.22)*cote[...,None])*.55; c+=fil[...,None]*(C(.10,.34,.62)*(1-cote)[...,None]+rose*cote[...,None]*1.6)*.55
c=add(c,ss(.45,.8,fbm(P+w*.5,2.2,6,70))*ss(0,.3,y)*(1-bande*.7),C(.020,.016,.045))
noir=ss(.55,.80,rid(Q+w2*.2,2.7,6,81))*bande*ss(.02,.25,y); c*=(1-.78*noir)[...,None]
# poussière d'étoiles dans la bande
c=add(c,bande*ss(.45,.75,n2)*ss(0,.2,y)*(1-.8*noir),C(.030,.034,.050))
# clarté d'horizon : bleu violet d'un côté, chaude vers le soleil
hz=np.exp(-np.maximum(y,-.02)*9.5); hz2=np.exp(-np.maximum(y,-.02)*26); sol=np.exp(-an*2.3); nh=.65+.7*fbm(P*C(1,3.2,1),3.1,5,90)
c*=.80; c=add(c,hz*nh,C(.016,.022,.050)); c=add(c,hz2*nh,C(.020,.022,.040)); c+=(sol*(hz*.8+.12)*nh)[...,None]*C(.52,.23,.11); c=add(c,np.exp(-an*7.5),C(.62,.36,.18)); c=add(c,np.exp(-an*22),C(1.2,.95,.7))
m=y<.0; print('min',c.min(),'moy haut',c[:H//2].mean((0,1)),'max',c.max())
c=cv2.resize(c,(4096,2048),interpolation=cv2.INTER_CUBIC); c=np.maximum(c,0); r=np.random.RandomState(5); c*=1+.10*(cv2.GaussianBlur(r.rand(2048,4096).astype('f4'),(0,0),.7)[...,None]-.5)
v=np.sqrt(np.clip(c/2.2,0,1)); u=(v*255+r.rand(*v.shape)).astype('u1')[:1200]; cv2.imwrite(O+'ciel.webp',u[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,88])
f=lambda x:np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1); cv2.imwrite('/tmp/ciel2.jpg',cv2.resize((f(c[:1100]*1.35)**(1/2.2)*255)[...,::-1].astype('u1'),(1800,484),interpolation=cv2.INTER_AREA))
