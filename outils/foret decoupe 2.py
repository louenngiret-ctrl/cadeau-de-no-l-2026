# Découpe les nouvelles planches (11 déc.) en éléments numérotés + planche de contrôle
import cv2, numpy as np, os, sys
from PIL import Image, ImageDraw, ImageFont
os.makedirs('elements2', exist_ok=True)
for nom in sys.argv[1:]:
    im=cv2.imread(f'brut/v2/{nom}.png',cv2.IMREAD_UNCHANGED); a=im[:,:,3]
    # le titre noir en haut à gauche est opaque : on l'ignore (bande du haut)
    m=(a>24).astype(np.uint8)
    k=25 if nom in ('buisson','plantes') else 9
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((k,k),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(m,8); H,W=a.shape
    res=[]
    for i in range(1,n):
        x,y,w,h,ar=st[i]
        if ar<0.0015*H*W: continue
        # texte du titre : composantes très noires en haut
        c=im[y:y+h,x:x+w]; mm=lab[y:y+h,x:x+w]==i
        if y<0.16*H and c[:,:,:3][mm].mean()<40: continue
        res.append((x,y,w,h,i))
    res.sort(key=lambda r:(round(r[1]/(H*0.22)),r[0]))
    prev=Image.new('RGB',(W//4,H//4),(150,150,150)); pv=Image.fromarray(cv2.cvtColor(cv2.resize(im,(W//4,H//4)),cv2.COLOR_BGRA2RGBA)); prev.paste(pv,(0,0),pv); d=ImageDraw.Draw(prev)
    for j,(x,y,w,h,i) in enumerate(res):
        c=im[y:y+h,x:x+w].copy(); c[:,:,3]=np.where(lab[y:y+h,x:x+w]==i,c[:,:,3],0)
        cv2.imwrite(f'elements2/{nom}_{j:02d}.png',c)
        d.rectangle([x//4,y//4,(x+w)//4,(y+h)//4],outline=(255,0,0),width=2); d.text((x//4+4,y//4+4),str(j),fill=(255,255,0))
    prev.save(f'elements2/_{nom}.jpg'); print(nom,len(res))
