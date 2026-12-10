import cv2, numpy as np, glob, os, json, shutil
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
B='brut/'; O='kit/'; shutil.rmtree(O,ignore_errors=True); os.makedirs(O)
def charger(f):
    im=cv2.imread(f,cv2.IMREAD_UNCHANGED)
    if im.shape[2]==3: im=cv2.cvtColor(im,cv2.COLOR_BGR2BGRA)
    return im
def rogner(im,seuil=12):
    a=im[:,:,3]; ys,xs=np.where(a>seuil)
    return im[ys.min():ys.max()+1, xs.min():xs.max()+1]
def separer(im,k=3,mini=0.05):
    a=im[:,:,3]; m=(a>24).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((k,k),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(m,8); tot=(a>24).sum(); out=[]
    for i in np.argsort(-st[:,4]):
        if i==0 or st[i,4]<mini*tot: continue
        x,y,w,h,_=st[i]; c=im[y:y+h,x:x+w].copy(); c[:,:,3]=np.where(lab[y:y+h,x:x+w]==i,c[:,:,3],0); out.append(c)
    return sorted(out,key=lambda c:0)
def plus_grand(im): return separer(im,15,0.0)[0]
# --- étalonnage commun (Reinhard partiel en Lab, sur les pixels opaques)
CIBLE={'feuillage':(118,120,152,0.55),'bois':(108,128,140,0.45),'roche':(120,124,140,0.45),'fougere':(128,112,160,0.5)}
def etalonner(im,cat):
    L0,a0,b0,k=CIBLE[cat]
    bgr=im[:,:,:3]; al=im[:,:,3]; lab=cv2.cvtColor(bgr,cv2.COLOR_BGR2LAB).astype(np.float32); m=al>200
    mu=lab[m].mean(0); sd=lab[m].std(0)+1e-3
    cible=np.array([L0,a0,b0],np.float32)
    # rapprocher la moyenne (k) ; contraste de luminance ramené vers 38 (à moitié)
    nl=lab.copy()
    nl[:,:,0]=(lab[:,:,0]-mu[0])*(1+0.5*(38/sd[0]-1))+mu[0]+k*(cible[0]-mu[0])
    for c in (1,2): nl[:,:,c]=lab[:,:,c]+k*(cible[c]-mu[c])
    out=cv2.cvtColor(np.clip(nl,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)
    # liseré clair des détourages : on assombrit le bord semi-transparent
    bord=((al>8)&(al<230)).astype(np.float32); bord=cv2.GaussianBlur(bord,(0,0),1.2)[:,:,None]
    out=(out*(1-0.45*bord)).astype(np.uint8)
    return cv2.merge([*cv2.split(out),al])
def taille(im,h=None,maxi=None):
    H,W=im.shape[:2]; s=1
    if h: s=h/H
    if maxi: s=min(s if h else 1, maxi/max(H,W))
    if s<1: im=cv2.resize(im,(max(1,round(W*s)),max(1,round(H*s))),interpolation=cv2.INTER_AREA)
    return im
KIT={'nom':'Forêt de Brocèlyendeux','version':'v1','elements':{}}
def sauver(nom,im,cat,type_,source):
    im=rogner(im); cv2.imwrite('/tmp/k.png',im)
    Image.open('/tmp/k.png').save(O+nom+'.webp','WEBP',quality=86,method=5)
    KIT['elements'][nom]={'fichier':nom+'.webp','type':type_,'taille':[int(im.shape[1]),int(im.shape[0])],'source':source}
# --- arbres photo
meye=sorted(glob.glob(B+'Asset arbres (photo realiste 1er choix) (1)/*.png'))
exclus=['f09711']   # détourage raté (damier dans le feuillage)
i=0
for f in meye:
    if any(e in f for e in exclus): continue
    i+=1; im=charger(f); im=etalonner(rogner(im),'feuillage'); sauver(f'arbre loin {i:02d}',im,'feuillage','arbre','meye.dk (Mikkel Eye)')
gam=['Tree_04','Tree_05','Tree_06','Tree_07','Tree_08','Tree_09']
for j,n in enumerate(gam,1):
    im=charger(B+f'asset buisson 1 er choix/{n}_cutouts_gamma22com.png'); im=taille(rogner(im),h=1700); sauver(f'arbre proche {j:02d}',etalonner(im,'feuillage'),'feuillage','arbre','gamma22 (Mariusz Rawski)')
for j,n in enumerate(['Bush_01','Bush_04','Bush_06'],1):
    im=charger(B+f'asset buisson 1 er choix/{n}_cutouts_gamma22com.png'); im=taille(rogner(im),h=800); sauver(f'buisson {j:02d}',etalonner(im,'feuillage'),'feuillage','buisson','gamma22 (Mariusz Rawski)')
# --- déco (planches de Louenn)
E='elements/'
def el(n): return charger(E+n+'.png')
D={'fougere':['planche1_00','planche1_01','planche1_02','planche1_03','planche1_04'],
   'souche':['planche2_00','planche2_01','planche2_02','planche2_04','planche2_05','planche3_02','planche3_04','planche5_02','planche5_07'],
   'tronc couche':['planche3_00','planche3_01','planche3_06','planche3_07','planche3_08','planche4_00','planche4_06','planche5_04','planche5_05','planche5_08'],
   'bois mort':['planche3_03','planche3_05','planche5_01'],
   'rocher':['planche4_02','planche4_03','planche4_04','planche4_05','planche4_07','planche6_00','planche6_01','planche6_02','planche6_03'],
   'arbre mort':['planche5_00','planche5_03','planche5_06'],
   'liane':['planche7_00','planche7_01']}
CAT={'fougere':'fougere','souche':'bois','tronc couche':'bois','bois mort':'bois','rocher':'roche','arbre mort':'bois','liane':'fougere'}
MAXI={'fougere':700,'souche':800,'tronc couche':900,'bois mort':700,'rocher':800,'arbre mort':1100,'liane':1100}
for t,L in D.items():
    ims=[el(n) for n in L]
    # éléments collés à séparer
    if t=='tronc couche': ims+= separer(el('planche2_03'))[:2]+separer(el('planche4_01'))[:2]
    if t=='rocher': ims+= separer(el('planche6_04'))[:2]
    for j,im in enumerate(ims,1):
        sauver(f'{t} {j:02d}',etalonner(taille(rogner(im),maxi=MAXI[t]),CAT[t]),CAT[t],t,'planches de Louenn')
# --- champignons (kuschelirmel-stock, crédit demandé)
for j,n in enumerate(['mushrooms_02a_cut','mushrooms_02b_cut'],1):
    im=charger(B+f'Asset champignons/Cut Out Mushrooms Pack 02_by_kuschelirmel-stock/{n}.png'); im=plus_grand(im)
    sauver(f'champignons {j:02d}',etalonner(taille(rogner(im),maxi=600),'bois'),'bois','champignons','kuschelirmel-stock (DeviantArt), crédit')
json.dump(KIT,open(O+'kit.json','w'),ensure_ascii=False,indent=1)
print(len(KIT['elements']), sum(os.path.getsize(O+f) for f in os.listdir(O))//1024,'Ko')
