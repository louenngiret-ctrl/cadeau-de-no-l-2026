# Kit forêt v2 (11 déc.) : ajoute au kit les nouvelles planches de Louenn (buissons, arbustes, champignons, racines, bâton, panneau)
import cv2, numpy as np, os, json, sys
from PIL import Image
O=sys.argv[1]   # dossier du kit (assets/Forêt de Brocèlyendeux/)
KIT=json.load(open(O+'kit.json')); KIT['version']='v2'
def charger(f):
    im=cv2.imread(f,cv2.IMREAD_UNCHANGED)
    return im if im.shape[2]==4 else cv2.cvtColor(im,cv2.COLOR_BGR2BGRA)
def rogner(im,seuil=12):
    a=im[:,:,3]; ys,xs=np.where(a>seuil); return im[ys.min():ys.max()+1, xs.min():xs.max()+1]
def separer(im,k=3,mini=0.05):
    a=im[:,:,3]; m=(a>24).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((k,k),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(m,8); tot=(a>24).sum(); out=[]
    for i in np.argsort(-st[:,4]):
        if i==0 or st[i,4]<mini*tot: continue
        x,y,w,h,_=st[i]; c=im[y:y+h,x:x+w].copy(); c[:,:,3]=np.where(lab[y:y+h,x:x+w]==i,c[:,:,3],0); out.append((y,c))
    return [c for y,c in sorted(out,key=lambda t:t[0])]
CIBLE={'feuillage':(118,120,152,0.55),'bois':(108,128,140,0.45),'roche':(120,124,140,0.45),'fougere':(128,112,160,0.5),'champi':(128,130,145,0.18),'objet':(112,130,142,0.25)}
def etalonner(im,cat):
    L0,a0,b0,k=CIBLE[cat]
    bgr=im[:,:,:3]; al=im[:,:,3]; lab=cv2.cvtColor(bgr,cv2.COLOR_BGR2LAB).astype(np.float32); m=al>200
    mu=lab[m].mean(0); sd=lab[m].std(0)+1e-3; cible=np.array([L0,a0,b0],np.float32); nl=lab.copy()
    nl[:,:,0]=(lab[:,:,0]-mu[0])*(1+0.5*(38/sd[0]-1))+mu[0]+k*(cible[0]-mu[0])
    for c in (1,2): nl[:,:,c]=lab[:,:,c]+k*(cible[c]-mu[c])
    out=cv2.cvtColor(np.clip(nl,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)
    bord=((al>8)&(al<230)).astype(np.float32); bord=cv2.GaussianBlur(bord,(0,0),1.2)[:,:,None]
    out=(out*(1-0.45*bord)).astype(np.uint8)
    return cv2.merge([*cv2.split(out),al])
def taille(im,maxi):
    H,W=im.shape[:2]; s=min(1,maxi/max(H,W))
    return cv2.resize(im,(max(1,round(W*s)),max(1,round(H*s))),interpolation=cv2.INTER_AREA) if s<1 else im
def pied(im):   # ligne (fraction de la hauteur) sous laquelle il reste moins de 35 % de la largeur opaque : le vrai « pied » posé au sol
    if im.ndim<3 or im.shape[2]<4: return 1.0
    a=im[:,:,3]>40; larg=a.sum(1); ref=larg.max(); H=len(larg)
    for y in range(H-1,0,-1):
        if larg[y]>0.35*ref: return round((y+1)/H,3)
    return 1.0
def sauver(nom,im,cat,type_,source,maxi):
    im=taille(rogner(etalonner(rogner(im),cat)),maxi); cv2.imwrite('/tmp/k.png',im)
    Image.open('/tmp/k.png').save(O+nom+'.webp','WEBP',quality=86,method=5)
    KIT['elements'][nom]={'fichier':nom+'.webp','type':type_,'taille':[int(im.shape[1]),int(im.shape[0])],'source':source,'pied':pied(im)}
E='elements2/'; el=lambda n: charger(E+n+'.png'); S='planches de Louenn (11 déc.)'
for j,n in enumerate(['buisson_00','buisson_01','buisson_02','buisson_03'],4): sauver(f'buisson {j:02d}',el(n),'feuillage','buisson',S,1000)
for j,n in enumerate(['buisson_04','buisson_05','buisson_06'],1): sauver(f'buisson baies {j:02d}',el(n),'feuillage','buisson',S,900)
haut,bas=separer(el('plantes_01'),5,0.2)[:2]
for j,im in enumerate([el('plantes_00'),haut,el('plantes_02'),el('plantes_03'),bas],1): sauver(f'arbuste {j:02d}',im,'feuillage','arbuste',S,1000)
sauver('fougere touffe 01',el('champi_00'),'fougere','fougere',S,700)
sauver('champignon grand 01',el('champi_01'),'champi','champignon',S,700)
sauver('champignon grand 02',el('champi_09'),'champi','champignon',S,700)
for j,n in enumerate([2,3,4,5,6,7,8,10,11,12,13,14,15],1): sauver(f'champignon {j:02d}',el(f'champi_{n:02d}'),'champi','champignon',S,420)
for j in (1,2): sauver(f'racine {j:02d}',el(f'racine_{j-1:02d}'),'bois','racine',S,1500)
sauver('baton',el('baton_00'),'objet','objet',S,1000)
sauver('panneau',el('panneau_00'),'objet','objet',S,1100)
# pied des anciens éléments aussi
for nom,e in KIT['elements'].items():
    if 'pied' not in e and nom!='sol bande': e['pied']=pied(cv2.imread(O+e['fichier'],cv2.IMREAD_UNCHANGED))
json.dump(KIT,open(O+'kit.json','w'),ensure_ascii=False,indent=1)
print(len(KIT['elements']))
