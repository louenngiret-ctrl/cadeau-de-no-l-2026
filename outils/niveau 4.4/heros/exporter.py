import numpy as np, cv2, guide as G
from PIL import Image, ImageFilter
D='/home/claude/depot/assets/Le monde des souvenirs/heros/'
ORDRE=['laita','romanus','axel','chloe','cassie','roxane','louenn']     # heros 1 à 7, même ordre que la fresque
R={}
for i,n in enumerate(ORDRE,1):
    z=np.load(f'sortie/{n}.npz'); P=z['P'].astype('f4')/65535; A=z['A'].astype('f4')/65535; P=cv2.resize(P,(705,1000),interpolation=cv2.INTER_AREA); A=cv2.resize(A,(705,1000),interpolation=cv2.INTER_AREA)
    b=14; f=np.ones_like(A); r=np.linspace(0,1,b); f[:b]*=r[:,None]; f[-b:]*=r[::-1,None]; f[:,:b]*=r; f[:,-b:]*=r[::-1]; A=A*f; P=P*f[...,None]
    C=np.where(A[...,None]>.004,P/np.maximum(A[...,None],1e-4),0); d=C.copy()
    for s in (3,9,27): B=cv2.GaussianBlur(P,(0,0),s)/np.maximum(cv2.GaussianBlur(A,(0,0),s),1e-4)[...,None]; d=np.where((A[...,None]>.02)|(d.sum(-1,keepdims=True)>.05),d,B)
    I=(np.dstack([d,A]).clip(0,1)*255+.5).astype('u1'); Image.fromarray(I,'RGBA').save(D+f'heros {i}.webp',quality=86,method=6,alpha_quality=90,exact=True); R[n]=(P,A)
# planche pour Louenn
W,H=2560,1440; yy,xx=np.mgrid[0:H,0:W].astype('f4'); f=np.zeros((H,W,3),'f4'); f[:]=[.035,.040,.105]; f+=np.exp(-(((xx-W/2)/1100)**2+((yy-760)/520)**2))[...,None]*np.float32([.05,.16,.17]); rg=np.random.default_rng(3)
for _ in range(420): x,y=rg.integers(0,W),rg.integers(0,H); f[y,x]+=rg.uniform(.2,.9)
f=cv2.GaussianBlur(f,(0,0),.8); place=[('roxane',250,.80,560),('chloe',640,.92,470),('axel',2300,.80,585),('laita',1960,.88,520),('louenn',930,1.0,600),('romanus',1640,1.0,600),('cassie',1290,1.12,640)]
for n,x,s,yb in place:
    P,A=R[n]; h=int(1000*s); w=int(705*s); p=cv2.resize(P,(w,h)); a=cv2.resize(A,(w,h)); y0=yb-430; x0=x-w//2; Y0,Y1=max(0,y0),min(H,y0+h); X0,X1=max(0,x0),min(W,x0+w); q=p[Y0-y0:Y1-y0,X0-x0:X1-x0]; k=a[Y0-y0:Y1-y0,X0-x0:X1-x0,None]*.93; f[Y0:Y1,X0:X1]=f[Y0:Y1,X0:X1]*(1-k)+q*.98
g=cv2.GaussianBlur(f,(0,0),24); f=f+g*.22; Image.fromarray((f.clip(0,1)*255).astype('u1')).save('/tmp/Les héros en peinture.jpg',quality=90)
