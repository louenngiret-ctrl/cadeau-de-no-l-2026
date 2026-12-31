# ayni.py : détache Ayni du tableau 57 de Louenn ; la chevelure et la robe finissent en traînées de pinceau
import numpy as np,cv2,sys
from PIL import Image,ImageDraw
S='sources/57 Ayni endormie.png'
I=np.array(Image.open(S).convert('RGB').resize((1600,900),Image.LANCZOS)); H,W=900,1600
if len(sys.argv)>1:
    g=Image.fromarray(I); d=ImageDraw.Draw(g)
    for x in range(0,1600,100): d.line((x,0,x,900),fill=(255,255,0),width=1); d.text((x+2,2),str(x),fill=(255,255,0))
    for y in range(0,900,100): d.line((0,y,1600,y),fill=(255,255,0),width=1); d.text((2,y+2),str(y),fill=(255,255,0))
    g.save('/tmp/ay1.jpg',quality=88); sys.exit()
P=[(497,300),(540,290),(600,288),(645,315),(655,350),(650,372),(690,365),(720,342),(820,326),(880,333),(910,350),(990,362),(1060,352),(1160,345),(1240,330),(1320,300),(1385,262),(1440,262),(1600,360),(1600,800),(1100,805),(925,790),(900,796),(862,795),(800,722),(745,650),(708,565),(735,560),(722,505),(690,480),(660,455),(650,445),(600,412),(594,398),(598,405),(575,480),(540,515),(530,535),(500,540),(490,600),(452,620),(450,740),(480,800),(420,800),(200,800),(0,760),(0,600),(60,540),(130,480),(230,452),(290,436),(380,424),(440,402),(462,392),(442,362),(452,335),(462,310)]
m=Image.new('L',(W*2,H*2),0); ImageDraw.Draw(m).polygon([(x*2,y*2) for x,y in P],fill=255); m=np.array(m.resize((W,H),Image.LANCZOS)).astype(np.float32)/255
# bords : on laisse l'image décider dans une bande de quelques pixels
gc=np.full((H,W),cv2.GC_BGD,np.uint8); gc[m>.5]=cv2.GC_FGD; ba=cv2.dilate((m>.5).astype(np.uint8),np.ones((11,11)))-cv2.erode((m>.5).astype(np.uint8),np.ones((11,11))); gc[ba>0]=np.where(m[ba>0]>.5,cv2.GC_PR_FGD,cv2.GC_PR_BGD)
gc[:, :620][ba[:, :620]>0]=np.where(m[:, :620][ba[:, :620]>0]>.5,cv2.GC_FGD,cv2.GC_BGD)
cv2.grabCut(I[...,::-1].copy(),gc,None,np.zeros((1,65)),np.zeros((1,65)),3,cv2.GC_INIT_WITH_MASK); a=np.isin(gc,(cv2.GC_FGD,cv2.GC_PR_FGD)).astype(np.float32); a=cv2.GaussianBlur(cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((5,5))),(0,0),1.1)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); r=np.random.default_rng(5)
def stries(ang,l,s,g):   # du bruit étiré dans une direction : des poils de pinceau
    q=np.random.default_rng(g).random((H+400,W+400)).astype(np.float32); q=cv2.GaussianBlur(q,(0,0),s); k=np.zeros((l*2+1,l*2+1),np.float32); c,d=np.cos(ang),np.sin(ang); [k.__setitem__((int(round(l+t*d)),int(round(l+t*c))),1) for t in np.linspace(-l,l,l*4)]; q=cv2.filter2D(q,-1,k/k.sum())[200:200+H,200:200+W]; return (q-q.min())/(q.max()-q.min())
def fin(d,n,b=.30): return np.clip((1-d+(n-.5)*b*2.4-.0)/b,0,1)   # d : 0 dedans → 1 dehors
n1=stries(.18,90,1.6,1); n2=stries(1.35,80,1.6,2); n3=stries(2.55,90,1.6,3)
dr=np.clip((xx-1010)/470,0,1.4); db=np.clip((yy-560+.20*np.maximum(0,xx-960))/215,0,1.4)*(xx>925); hg=np.clip((330-xx)/330,0,1.4)*.95+np.clip((yy-520)/230,0,1.2)*(xx<520); b=a*fin(dr,n1)*fin(db,n2)*np.where(xx<560,fin(hg,n3),1)
C=I.astype(np.float32)/255; C=C*(1.06-.30*np.clip((yy-300)/600,0,1))[...,None]
o=np.dstack([np.clip(C,0,1)*255,b*255]).astype(np.uint8); ys,xs=np.where(b>.02); o=o[ys.min():ys.max()+1,xs.min():xs.max()+1]; print(o.shape)
Image.fromarray(o).save('/home/claude/depot/assets/Tout Whippin/ayni.webp',quality=90,method=6)
f=Image.new('RGB',(o.shape[1],o.shape[0]),(7,6,16)); f.paste(Image.fromarray(o),(0,0),Image.fromarray(o)); f.save('/tmp/ay2.jpg',quality=90)
