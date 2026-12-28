import os; os.chdir('/home/claude/b26')
from PIL import Image,ImageDraw,ImageFilter
import numpy as np,cv2
from scipy import ndimage as nd
s=open('images.py').read(); K='/home/claude/depot/assets/La chambre de la reine/'
exec(s[s.index("def serrer"):s.index("# ----",s.index("def serrer"))]); i=s.index("def fantome"); f=s[i:s.index("def part")]
exec(f); exec(f.replace("def fantome(im,H):","def fantome2(im,H,R):").replace("H*.0055","R*.0055").replace("H*.028","R*.028").replace("H*.020","R*.020"))
D='/mnt/user-data/uploads/Vidéo Noël 2026/02 Assets prêts/Personnages et ennemis/Sous sol chad city/'
# le corps assis, sans la patte de devant : on coupe la planche AVANT la teinte, le liseré vert se refait tout seul sur la coupe
c=Image.open(D+'Asset marionette chat fantôme assis.png').convert('RGBA').crop((2568,584,3728,1848)); a=np.array(c)[:,:,3]>60; y,x=np.nonzero(a); X0,Y0=x.min(),y.min(); k=760/(y.max()+1-Y0)
A=[(20,520),(104,522),(112,546),(123,572),(137,598),(154,621),(173,640),(190,655),(198,672),(197,700),(188,745),(184,840),(20,840)]
m=Image.new('L',c.size,255); ImageDraw.Draw(m).polygon([((p-40)/k+X0,(q-40)/k+Y0) for p,q in A],fill=0); m=m.filter(ImageFilter.GaussianBlur(3)); r=np.array(c); r[:,:,3]=(r[:,:,3].astype(np.float32)*np.array(m)/255).astype(np.uint8)
B=fantome(Image.fromarray(r),760); print(B.size); B.save(K+'chat assis pousse.webp',quality=92,method=6)
# la patte : celle de la vue de côté, la seule avec de vrais coussinets
p=Image.open(D+'Asset marionnete chat fantôme vue de côté.png').convert('RGBA').crop((600,1796,1000,2400)); r=np.array(p); L,n=nd.label(r[:,:,3]>60); z=nd.sum(np.ones_like(L),L,range(1,n+1)); r[:,:,3]=np.where(nd.binary_dilation(L==1+np.argmax(z),iterations=2),r[:,:,3],0)
P=fantome2(Image.fromarray(r),600,1250); q=np.array(P).astype(np.float32); h=q.shape[0]; yy=np.arange(h)[:,None]; q[:,:,3]*=np.clip((yy-52)/150,0,1)**1.2; P=Image.fromarray(q.astype(np.uint8)); print('patte',P.size); P.save(K+'chat patte.webp',quality=92,method=6)
W=Image.new('RGB',(1500,860),(70,60,80)); W.paste(B,(0,0),B); W.paste(P,(800,60),P); W.save('/tmp/patte.jpg')
