# Grand chêne du niveau 3.2 : tronc photo. Écorce synthétisée par patchs (pris dans les souches) sur une forme de tronc,
# ombrée en cylindre, posée sur le pied évasé de la souche 05.
# v0.2 : le bas du tronc se resserre sur le pied (plus de marche sur le côté) et se fond dans le pied
# sur une bande haute et irrégulière (plus de couture droite) ; mèche transparente du pied effacée.
# Usage : python3 "outils/foret chene.py" "assets/Forêt de Brocèlyendeux/"
import cv2, numpy as np, sys
from PIL import Image
K=sys.argv[1]; rng=np.random.default_rng(7)
s=cv2.imread(K+'souche 05.webp',cv2.IMREAD_UNCHANGED); H,W=s.shape[:2]; a=s[:,:,3]
def larg(im,y): xs=np.where(im[y,:,3]>200)[0]; return xs.min(),xs.max()
# sources d'écorce : zones pleines de la souche 05
src=[]
for y in range(int(H*0.22),int(H*0.62),40):
    x0,x1=larg(s,y); 
    for x in range(x0+40,x1-260,60): 
        p=s[y:y+240,x:x+220]
        if p.shape[0]==240 and p.shape[1]==220 and (p[:,:,3]>250).all(): src.append(p[:,:,:3])
print('patchs',len(src))
haut=1900; base=s[int(H*0.45):]; bh=base.shape[0]; OW=W
total=haut+bh-90
tex=np.zeros((total,OW,3),np.float32); wsum=np.zeros((total,OW,1),np.float32)
ph,pw=240,220; yy,xx=np.mgrid[0:ph,0:pw]; feather=np.exp(-(((xx-pw/2)/(pw*0.36))**2+((yy-ph/2)/(ph*0.36))**2))[:,:,None].astype(np.float32)
for i in range(900):
    p=src[rng.integers(len(src))]
    if rng.random()<0.5: p=cv2.flip(p,1)
    sy=rng.uniform(1.0,1.5); q=cv2.resize(p,(pw,int(ph*sy))); f=cv2.resize(feather,(pw,int(ph*sy)))[:,:,None]
    y=rng.integers(-q.shape[0]//2,haut+40); x=rng.integers(-pw//2,OW-pw//2)
    y0,y1=max(0,y),min(total,y+q.shape[0]); x0,x1=max(0,x),min(OW,x+pw)
    if y1<=y0 or x1<=x0: continue
    ff=np.clip(f[y0-y:y1-y,x0-x:x1-x]*1.8,0,1)
    tex[y0:y1,x0:x1]=tex[y0:y1,x0:x1]*(1-ff)+q[y0-y:y1-y,x0-x:x1-x].astype(np.float32)*ff
# forme du tronc : légère courbe, rétréci vers le haut, bords irréguliers
alpha=np.zeros((total,OW),np.float32)
bx0,bx1=larg(s,int(H*0.45)+5); bw=bx1-bx0
FONDU=240                                   # hauteur de la bande où le tronc se fond dans le pied
for Y in range(total):
    u=min(1,Y/haut); w=bw*(0.74+0.26*u**1.5); c=OW/2+30*np.sin(u*2.4+0.4)
    v=np.clip((Y-(haut-90-FONDU-120))/(FONDU+120),0,1); v=v*v*(3-2*v)   # en bas : centré et calé sur le haut du pied
    c=c*(1-v)+(bx0+bx1)/2*v; w=w*(1-v)+bw*0.97*v
    e=10*np.sin(Y*0.007+1)+6*np.sin(Y*0.019)+2*np.sin(Y*0.05)
    x0=int(c-w/2+e); x1=int(c+w/2-e*0.7)
    alpha[Y,max(0,x0):min(OW,x1)]=1
    # ombre de cylindre
    xs=np.arange(OW); t=np.clip((xs-x0)/max(1,x1-x0),0,1)
    sh=0.45+0.62*np.sin(np.pi*np.clip(t*0.9+0.05,0,1))**0.7*(1.0-0.25*t)
    tex[Y]*=sh[:,None]
alpha=cv2.GaussianBlur(alpha,(0,0),1.5)
out=np.zeros((total,OW,4),np.uint8); out[:,:,:3]=np.clip(tex,0,255); out[:,:,3]=(alpha*255).astype(np.uint8)
# pied évasé de la souche, fondu par le haut sur une bande irrégulière
base=base.copy(); base[:int(0.2*bh),int(OW*0.86):,3]=np.where(base[:int(0.2*bh),int(OW*0.86):,3]<235,0,base[:int(0.2*bh),int(OW*0.86):,3])   # mèche d'herbe transparente
y0=haut-90
xs=np.arange(OW); bruit=(60*np.sin(xs*0.021+0.7)+35*np.sin(xs*0.057+2.1)+18*np.sin(xs*0.13))   # bord du fondu, pas droit
for i in range(bh):
    Y=y0+i
    if Y>=total: break
    srcp=base[i].astype(np.float32); dst=out[Y].astype(np.float32)
    k=np.clip((i-70+bruit*0.6)/(FONDU*0.5),0,1)[:,None]; k=k*k*(3-2*k)
    al=(srcp[:,3:4]/255)*k
    mix=srcp*al+dst*(1-al)
    mix[:,3]=np.maximum(dst[:,3]*(1-k[:,0]*(srcp[:,3]<10)),srcp[:,3]*k[:,0])   # le tronc s'efface seulement là où le pied n'a rien
    out[Y]=np.clip(mix,0,255)
bas=out[-460:,:,3]; bas[bas<150]=0; out[-460:,:,3]=cv2.GaussianBlur(bas,(0,0),0.8)   # pas de voile transparent autour du pied
g=np.linspace(0.6,1,total)[:,None]; out[:,:,:3]=(out[:,:,:3]*g[:,:,None]).astype(np.uint8)
ys,xs=np.where(out[:,:,3]>10); out=out[ys.min():ys.max()+1,xs.min():xs.max()+1]
cv2.imwrite('/tmp/chene.png',out); Image.open('/tmp/chene.png').save(K+'grand chene tronc.webp','WEBP',quality=86,method=5)
print(out.shape)
import json
kp=K+'kit.json'; kit=json.load(open(kp)); kit['elements']['grand chene tronc']={'fichier':'grand chene tronc.webp','type':'objet','taille':[int(out.shape[1]),int(out.shape[0])],'source':'construit à partir de la souche 05 (outils/foret chene.py)'}
json.dump(kit,open(kp,'w'),ensure_ascii=False,indent=1)
