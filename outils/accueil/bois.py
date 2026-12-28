"""Bois de l'accueil et de l'administration (textures Poly Haven, CC0) : fond, panneau suspendu, plaque des boutons"""
import numpy as np,cv2
from PIL import Image
K="assets/L'arbre et la bibliothèque/planches.webp"; S='assets/Interface parchemin/'; r=np.random.default_rng(4)
T=cv2.resize(np.array(Image.open(K).convert('RGB')),(1024,1024)).astype(np.float32)/255
def chaud(a,t,g=1.): l=a.mean(2,keepdims=True); d=(l/l.mean())**g; return np.clip((a*.35+l*.65)/l.mean()*np.array(t)*(d/np.maximum(l/l.mean(),1e-3)),0,1)
Image.fromarray((chaud(T,(.150,.092,.056),1.35)*255).astype('uint8')).save(S+'fond bois.webp',quality=62)
def planche(l,h,y0,t,rug=7):   # une planche : bouts irréguliers, arêtes usées, lumière venue d'en haut
    a=cv2.resize(T[y0:y0+100,:],(int(1024*h/100*.62),h),interpolation=cv2.INTER_AREA); a=np.tile(a,(1,3,1))[:,:l]; a=chaud(a,t,1.25); yy,xx=np.mgrid[0:h,0:l].astype(np.float32)
    n=lambda k,m:np.interp(np.arange(k),np.linspace(0,k,m),r.uniform(-1,1,m)); g=(rug+n(h,14)*rug*.8+n(h,h//3)*rug*.35)[:,None]; d=(rug+n(h,14)*rug*.8+n(h,h//3)*rug*.35)[:,None]; o=(3+n(l,26)*2)[None]; u=(3+n(l,26)*2)[None]
    b=np.minimum(np.minimum(xx-g,l-1-xx-d),np.minimum(yy-o,h-1-yy-u)); al=np.clip(b+.5,0,1); a*=(1.12-.30*yy/h)[...,None]; a*=(1-.55*np.exp(-np.maximum(b,0)/5))[...,None]; a+=(.20*np.exp(-((yy-o-3)/2.2)**2))[...,None]*np.array([1,.72,.42]); return np.dstack([np.clip(a,0,1),al])
def pose(F,p,x,y): h,l=p.shape[:2]; f=F[y:y+h,x:x+l]; a=p[...,3:]; f[...,:3]=f[...,:3]*(1-a)+p[...,:3]*a; f[...,3:]=np.maximum(f[...,3:],a)
def clou(F,x,y,R=9):
    yy,xx=np.mgrid[-R-3:R+4,-R-3:R+4].astype(np.float32); d=np.hypot(xx,yy); a=np.clip(R-d+.5,0,1); c=np.dstack([np.clip(.16+.5*np.exp(-((xx+3)**2+(yy+3.5)**2)/9),0,1)*k for k in (1,.93,.82)]+[a]); f=F[y-R-3:y+R+4,x-R-3:x+R+4]; om=np.clip((R+3-np.hypot(xx,yy-2))/4,0,1)*.6; f[...,:3]*=(1-om[...,None]); pose(F,c.astype(np.float32),x-R-3,y-R-3)
P=np.zeros((330,1100,4),np.float32)
for i,(y,l,t) in enumerate(((0,1068,(.42,.245,.130)),(108,1090,(.46,.275,.150)),(216,1060,(.40,.230,.122)))): pose(P,planche(l,114,(115,520,730)[i],t,9),(1100-l)//2,y)
for x in (64,1036):
    for y in (54,276): clou(P,x,y)
Image.fromarray((P*255).astype('uint8')).save(S+'panneau bois.webp',quality=84)
B=np.zeros((120,560,4),np.float32); pose(B,planche(560,120,520,(.44,.26,.14),5),0,0); Image.fromarray((B*255).astype('uint8')).save(S+'plaque bois.webp',quality=82)
# la corde, qui se répète en hauteur
h,l=32,20; yy,xx=np.mgrid[0:h,0:l].astype(np.float32); u=(xx-l/2+.5)/(l/2-2); v=.5+.5*np.sin((yy/h*2+u*.55)*2*np.pi); c=(.30+.55*v)*np.sqrt(np.clip(1-u*u,0,1)); C=np.dstack([c*.86,c*.66,c*.40,np.clip((1-np.abs(u))*8,0,1)]); Image.fromarray((np.clip(C,0,1)*255).astype('uint8')).save(S+'corde.webp',lossless=True)
