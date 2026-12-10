# Découpe les 7 planches « déco forêt » en éléments (composantes de l'alpha), avec planche numérotée
import cv2, numpy as np, glob, os, json
from PIL import Image, ImageDraw
os.makedirs('elements', exist_ok=True)
out=[]
for f in sorted(glob.glob('brut/deco/*.png')):
    k=f.split('(')[-1].split(')')[0]
    im=cv2.imread(f,cv2.IMREAD_UNCHANGED); a=im[:,:,3]
    m=(a>24).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(m,8)
    H,W=a.shape
    for i in range(1,n):
        x,y,w,h,ar=st[i]
        if ar < 0.004*H*W: continue
        c=im[y:y+h,x:x+w].copy(); c[:,:,3]=np.where(lab[y:y+h,x:x+w]==i,c[:,:,3],0)
        nom=f'planche{k}_{len([o for o in out if o.startswith("planche"+k)]):02d}'
        cv2.imwrite(f'elements/{nom}.png',c); out.append(nom)
print(len(out))
