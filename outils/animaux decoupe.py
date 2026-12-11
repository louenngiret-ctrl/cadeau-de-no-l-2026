import cv2, numpy as np, os, sys
from PIL import Image, ImageDraw
for nom in sys.argv[1:]:
    im=cv2.imread(f'brut/{nom}.png',cv2.IMREAD_UNCHANGED); a=im[:,:,3]; H,W=a.shape
    m=(a>20).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(m,8); res=[]
    for i in range(1,n):
        x,y,w,h,ar=st[i]
        if ar<0.0008*H*W: continue
        c=im[y:y+h,x:x+w]; mm=lab[y:y+h,x:x+w]==i
        if y<0.15*H and c[:,:,:3][mm].mean()<45: continue
        res.append((x,y,w,h,i,ar))
    res.sort(key=lambda r:(r[0]))
    s=0.25; pv=Image.fromarray(cv2.cvtColor(cv2.resize(im,(int(W*s),int(H*s))),cv2.COLOR_BGRA2RGBA)); prev=Image.new('RGB',pv.size,(150,150,150)); prev.paste(pv,(0,0),pv); d=ImageDraw.Draw(prev)
    for j,(x,y,w,h,i,ar) in enumerate(res):
        c=im[y:y+h,x:x+w].copy(); c[:,:,3]=np.where(lab[y:y+h,x:x+w]==i,c[:,:,3],0)
        cv2.imwrite(f'el/{nom}_{j:02d}.png',c); print(nom,j,'x',x,'y',y,'w',w,'h',h,'aire',ar)
        d.rectangle([x*s,y*s,(x+w)*s,(y+h)*s],outline=(255,0,0),width=2); d.text((x*s+4,y*s+4),str(j),fill=(255,255,0))
    prev.save(f'el/_{nom}.jpg')
