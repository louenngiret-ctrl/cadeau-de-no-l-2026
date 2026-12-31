"""Les personnages donnés par Louenn, préparés en pièces : têtes séparées, bras, poses de Drakulah reliées par le mouvement des pixels"""
from PIL import Image,ImageFilter,ImageDraw
import numpy as np,cv2
O='/home/claude/depot/assets/Tout Whippin/'; import os; os.makedirs(O,exist_ok=True)
def sauver(im,n,q=88): im.save(O+n+'.webp',quality=q,method=6,alpha_quality=92); print(n,im.size,os.path.getsize(O+n+'.webp')//1024,'Ko')
def masque(size,poly,flou): m=Image.new('L',size,0); ImageDraw.Draw(m).polygon(poly,fill=255); return m.filter(ImageFilter.GaussianBlur(flou))
def couper(im,m): a=np.array(im).astype(float); a[...,3]*=np.array(m)/255.; return Image.fromarray(a.astype('uint8'))
# ---- Drakulah : les quatre poses recalées sur le trône
P=[Image.open(f'src/drak{i}.png').convert('RGBA') for i in range(4)]; ref=np.array(P[0]).astype(np.float32); hR,wR=ref.shape[:2]
def plat(a): return (a[...,:3]*(a[...,3:]/255)+110*(1-a[...,3:]/255)).astype(np.float32)
g0=cv2.cvtColor(plat(ref).astype(np.uint8),cv2.COLOR_RGB2GRAY); R=[ref]; mk=np.ones_like(g0); mk[260:1000,190:600]=0   # on cale sur le trône, sans la tête ni le buste
for i in (1,2,3):
    a=np.array(P[i]).astype(np.float32); s=hR/a.shape[0]; M=np.array([[s,0,(wR-a.shape[1]*s)/2],[0,s,0]],np.float32); a[...,:3]*=a[...,3:]/255; b0=cv2.warpAffine(a,M,(wR,hR),flags=cv2.INTER_AREA)
    pl_=lambda q:(q[...,:3]+110*(1-q[...,3:]/255)).clip(0,255).astype(np.uint8); g=cv2.cvtColor(pl_(b0),cv2.COLOR_RGB2GRAY); e,W=cv2.findTransformECC(g0,g,np.eye(2,3,dtype=np.float32),cv2.MOTION_AFFINE,(3,150,1e-6),mk,5); print('recalage',i,round(e,4)); T3=np.vstack([M,[0,0,1]]); W3=np.vstack([W,[0,0,1]]); K_=(np.linalg.inv(T3)@W3)[:2].astype(np.float32); b=cv2.warpAffine(a,K_,(wR,hR),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP); b[...,:3]/=np.maximum(b[...,3:]/255,1e-3); R.append(np.clip(b,0,255))
# tout ce qui ne bouge pas vient de la pose 1 ; seul le haut du corps change
x0,y0,x1,y1=170,240,620,1010; yy,xx=np.mgrid[0:hR,0:wR]; m=np.clip(np.minimum.reduce([(xx-x0)/40,(x1-xx)/40,(yy-y0)/30,(y1-yy)/90]),0,1); m=(m*m*(3-2*m))[...,None]
R=[ref]+[ref*(1-m)+r*m for r in R[1:]]
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); F=[]; N=[5,5,4]
def warp(a,fl): h,w=a.shape[:2]; X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); return cv2.remap(a,X+fl[...,0],Y+fl[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
C=[r[y0:y1,x0:x1].astype(np.float32) for r in R]
for k in range(3):
    A,B=C[k],C[k+1]; ga,gb=[cv2.GaussianBlur(cv2.cvtColor(plat(q).astype(np.uint8),cv2.COLOR_RGB2GRAY),(0,0),1.5) for q in (A,B)]; fa=cv2.GaussianBlur(dis.calc(ga,gb,None),(0,0),5); fb=cv2.GaussianBlur(dis.calc(gb,ga,None),(0,0),5)
    for j in range(N[k]): u=j/N[k]; v=u*u*(3-2*u); F.append(warp(A,-fa*v)*(1-v)+warp(B,-fb*(1-v))*v)
F.append(C[3]); print('images',len(F)); ec=1.0; W_,H_=int((x1-x0)*ec),int((y1-y0)*ec); n=len(F); col=5; pl=Image.new('RGBA',(W_*col,H_*((n+col-1)//col)))
for i,f in enumerate(F): pl.paste(Image.fromarray(np.clip(f,0,255).astype('uint8')).resize((W_,H_),Image.LANCZOS),((i%col)*W_,(i//col)*H_))
sauver(pl,'drakulah haut',86); sauver(Image.fromarray(np.clip(ref,0,255).astype('uint8')).resize((int(wR*.8),int(hR*.8)),Image.LANCZOS),'drakulah',88); print('drak',wR,hR,'zone',x0,y0,x1,y1,'n',n,'cellule',W_,H_)
# ---- la dame au bâton : tête (chapeau, cheveux, visage) et corps
d=Image.open('src/dame.png').convert('RGBA'); S=d.size; mt=masque(S,[(60,0),(560,0),(640,210),(655,330),(600,455),(520,505),(430,520),(330,500),(230,470),(90,440),(60,250)],3); sauver(couper(d,mt),'dame tete'); mc=Image.fromarray(255-np.array(masque(S,[(40,-20),(580,-20),(655,200),(665,330),(600,440),(520,480),(430,492),(330,470),(230,445),(70,420),(40,240)],3))); sauver(couper(d,mc),'dame corps')
# ---- le garçon de dos : le bras levé est une pièce à part
g=Image.open('src/garcon.png').convert('RGBA'); S=g.size; ma=masque(S,[(420,-10),(620,-10),(600,330),(560,470),(470,470),(410,380)],4); sauver(couper(g,ma).resize((S[0]*6//10,S[1]*6//10),Image.LANCZOS),'garcon bras'); mb=Image.fromarray(255-np.array(masque(S,[(430,-10),(620,-10),(590,300),(545,380),(470,370),(425,330)],5))); sauver(couper(g,mb).resize((S[0]*6//10,S[1]*6//10),Image.LANCZOS),'garcon corps')
h=Image.open('src/homme.png').convert('RGBA'); sauver(h.resize((h.width*7//10,h.height*7//10),Image.LANCZOS),'homme'); j=Image.open('src/jeune.png').convert('RGBA'); sauver(j,'jeune',86); s=Image.open('src/sorciere.png').convert('RGBA'); s=s.resize((s.width//2,s.height//2),Image.NEAREST); s.save(O+'sorciere.webp',lossless=True); print('sorciere',s.size)
p=Image.open('src/peuple.png').convert('RGBA'); sauver(p,'peuple',80)
