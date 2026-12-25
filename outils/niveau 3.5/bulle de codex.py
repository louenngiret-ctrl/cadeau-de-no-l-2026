"""La bulle de Codex refaite par Louenn le 24 décembre (image d'origine : « Sans titre - 24 décembre 2026 ») : on retire les
poussières détachées, on adoucit la coupe nette de l'ombre sous le coin roulé et on affûte la pointe. Le papier n'est pas touché.
Usage : python3 "bulle de codex.py" image.png"""
import cv2, numpy as np, os, sys
K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets',"L'arbre et la bibliothèque")
im=cv2.imread(sys.argv[1],cv2.IMREAD_UNCHANGED); n,l,st,_=cv2.connectedComponentsWithStats((im[...,3]>24).astype(np.uint8),connectivity=8); i=1+int(np.argmax(st[1:,4])); im[...,3]*=cv2.dilate((l==i).astype(np.uint8),np.ones((9,9),np.uint8)); x,y,w,h=st[i][:4]; c=im[y-6:y+h+6,x-6:x+w+6].copy(); H,W=c.shape[:2]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); a=c[...,3].astype(np.float32)/255
# l'ombre du coin roulé : elle s'éteint avant sa coupe
d=(yy-(388+(xx-60)*1.017)); sous=np.clip((d-6)/14,0,1)*(xx<640); f=np.clip((936-yy)/90,0,1)*np.clip((xx-60)/60,0,1); f=f*f*(3-2*f); a*=1-sous*(1-f)
# la pointe : un bord net, et le papier prolongé jusqu'à lui
P=np.array([[2240,960],[2250,990],[2296,1082],[2446,1214],[2692,1452],[2701,1448],[2664,1180],[2622,1080],[2604,985],[2604,960]],np.int32); q=np.zeros((H*2,W*2),np.uint8); cv2.fillPoly(q,[P*2],255); q=cv2.GaussianBlur(cv2.resize(q,(W,H),interpolation=cv2.INTER_AREA),(0,0),1.2).astype(np.float32)/255; z=(yy>992)&(xx>2100); a=np.where(z,q,a)
sol=((c[...,3]>235)).astype(np.uint8); _,lab=cv2.distanceTransformWithLabels(1-sol,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.where(sol>0); t=np.zeros((lab.max()+1,3),np.uint8); t[lab[ys,xs]]=c[ys,xs,:3]; m=z&(sol==0); c[...,:3][m]=t[lab[m]]; g=cv2.GaussianBlur(c[...,:3],(0,0),3); c[...,:3][m]=g[m]
c[...,3]=np.clip(a*255,0,255).astype(np.uint8); L=1200; r=cv2.resize(c,(L,round(H*L/W)),interpolation=cv2.INTER_AREA); ok,b=cv2.imencode('.webp',r,[cv2.IMWRITE_WEBP_QUALITY,88]); open(os.path.join(K,'bulle comte.webp'),'wb').write(b.tobytes()); print(r.shape,len(b)//1024,'Ko')
