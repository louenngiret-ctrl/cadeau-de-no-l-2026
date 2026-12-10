# Bande de sol vue de côté, raccordable à l'infini (gauche-droite) : lisière de mousse, chemin clair, litière de feuilles
import cv2, numpy as np
from PIL import Image
rng=np.random.default_rng(7)
W=2048; H=380; SOL=150   # ligne des pieds dans la bande
T='brut/sols/textures/'
def tex(n, hfac):
    d=cv2.imread(T+n+'_diff_4k.jpg'); ao=cv2.imread(T+n+'_ao_4k.jpg',0)
    d=(d.astype(np.float32)*(0.55+0.45*ao[:,:,None]/255)).clip(0,255).astype(np.uint8)
    d=cv2.resize(d,(W,int(W*hfac)),interpolation=cv2.INTER_AREA)   # écrasée en hauteur : vue rasante
    return d
def bruit(h,w,echelle,graine):
    r=np.random.default_rng(graine).standard_normal((h,w)); F=np.fft.fft2(r)
    fy=np.fft.fftfreq(h)[:,None]; fx=np.fft.fftfreq(w)[None,:]; f=np.sqrt((fx*w/echelle)**2+(fy*h/echelle*3)**2)
    n=np.real(np.fft.ifft2(F*np.exp(-f**2))); n=(n-n.mean())/n.std(); return n
def bruit1(w,echelle,graine):   # bruit 1D périodique et doux (bords)
    r=np.random.default_rng(graine).standard_normal(w); F=np.fft.fft(r); f=np.abs(np.fft.fftfreq(w))*w/echelle
    n=np.real(np.fft.ifft(F*np.exp(-f**2))); return ((n-n.mean())/n.std())[None,:]
def bruit2(h,w,echelle,graine):  # bruit 2D isotrope périodique
    r=np.random.default_rng(graine).standard_normal((h,w)); F=np.fft.fft2(r)
    fy=np.abs(np.fft.fftfreq(h))[:,None]*h; fx=np.abs(np.fft.fftfreq(w))[None,:]*w
    k=np.exp(-((fx/(w/echelle))**2+(fy/(h/echelle*(h/w)))**2)) if False else np.exp(-((fx*echelle/w)**2+(fy*echelle/w)**2))
    n=np.real(np.fft.ifft2(F*k)); return (n-n.mean())/n.std()
def bande(img,y0,h):   # répète verticalement si besoin
    reps=int(np.ceil((y0+h)/img.shape[0]))+1; t=np.vstack([img]*reps); return t[y0:y0+h]
mousse=tex('rocky_terrain_02',0.30); chemin=tex('stony_dirt_path',0.26); litiere=tex('forrest_ground_01',0.40); herbe=tex('sparse_grass',0.30)
out=np.zeros((H,W,3),np.float32); a=np.zeros((H,W),np.float32)
ys=np.arange(H)[:,None].astype(np.float32)
n1=bruit1(W,40,1); n2=bruit1(W,12,2); n3=bruit1(W,25,3); m2=bruit2(H,W,40,4)
# couches : litière partout, chemin au milieu, mousse/herbe en lisière haute
base=bande(litiere,0,H).astype(np.float32)
hb=bande(herbe,40,H).astype(np.float32)
mix=np.clip(0.5+0.35*m2,0,1)[:,:,None]; base=base*(1-0.35*mix)+hb*0.35*mix
ch=bande(chemin,0,H).astype(np.float32); g=ch.mean(2,keepdims=True); ch=(ch*0.6+g*0.4)*1.45+12
bord_haut=SOL-34+5*n2+3*n1; bord_bas=SOL+46+10*n3
mch=np.clip((ys-bord_haut)/8,0,1)*np.clip((bord_bas-ys)/22,0,1)
mch*=np.clip(0.8+0.35*m2,0,1)
out=base*(1-mch[:,:,None])+ch*mch[:,:,None]
mo=bande(mousse,0,H).astype(np.float32)*1.05
lisiere=np.clip((SOL-30+6*n1-ys)/10,0,1)       # mousse au-dessus du chemin
out=out*(1-lisiere[:,:,None])+mo*lisiere[:,:,None]
# bord supérieur déchiqueté (touffes) : alpha
haut=SOL-56+4*n1+2*n2
a=np.clip((ys-haut)/2.5,0,1)
# lumière : le chemin plus clair, le bas plongé dans l'ombre, liseré sombre sous la lisière
lum=np.ones((H,1),np.float32)
lum*=np.clip(1-0.5*np.clip((ys-(SOL+40))/(H-SOL-40),0,1)**0.8,0.25,1)
out*=lum[:,:,None] if lum.ndim==2 else lum
ombre=np.exp(-((ys-(SOL-34))/10)**2)*0.35; out*=(1-ombre)[:,:,None]
out=np.clip(out,0,255).astype(np.uint8)
rgba=np.dstack([out,(a*255).astype(np.uint8)])
cv2.imwrite('/tmp/sol.png',rgba); Image.open('/tmp/sol.png').save('kit/sol bande.webp','WEBP',quality=86,method=5)
# textures carrées simples (1024) pour les plateformes et les sols des niveaux
for n,nom in [('forrest_ground_01','sol litiere'),('rocky_terrain_02','sol mousse'),('stony_dirt_path','sol chemin'),('sparse_grass','sol herbe')]:
    d=cv2.imread(T+n+'_diff_4k.jpg'); ao=cv2.imread(T+n+'_ao_4k.jpg',0)
    d=(d.astype(np.float32)*(0.55+0.45*ao[:,:,None]/255)).clip(0,255).astype(np.uint8); d=cv2.resize(d,(1024,1024),interpolation=cv2.INTER_AREA)
    cv2.imwrite('/tmp/t.png',d); Image.open('/tmp/t.png').save(f'kit/{nom}.webp','WEBP',quality=84,method=5)
import json; k=json.load(open('kit/kit.json'))
k['elements']['sol bande']={'fichier':'sol bande.webp','type':'sol','taille':[W,H],'ligne des pieds':SOL,'source':'Poly Haven (CC0) : forrest ground 01, stony dirt path, rocky terrain 02, sparse grass'}
for nom in ['sol litiere','sol mousse','sol chemin','sol herbe']: k['elements'][nom]={'fichier':nom+'.webp','type':'texture','taille':[1024,1024],'source':'Poly Haven (CC0)'}
k['police']=None; k.pop('police')
json.dump(k,open('kit/kit.json','w'),ensure_ascii=False,indent=1)
# aperçu : deux bandes côte à côte pour vérifier le raccord
v=np.hstack([rgba,rgba]); bg=np.full(v.shape[:2]+(3,),(40,60,50),np.uint8); al=v[:,:,3:]/255
cv2.imwrite('sol apercu.jpg',(v[:,:,:3]*al+bg*(1-al)).astype(np.uint8)[:, 1024:3072])
