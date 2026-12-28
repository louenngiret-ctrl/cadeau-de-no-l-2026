"""La main de Cacasouille qui tourne les pages (vue par ses yeux) : main du dossier de Louenn + manche du pull"""
import re,base64,io,numpy as np,cv2
from PIL import Image,ImageFilter
K='/home/claude/depot/assets/La chambre de la reine/'; m=Image.open('/tmp/lec/main3.png').convert('RGBA'); a=np.array(m).astype(np.float32)
# carnation : ramenée vers celle des mains de la lecture (un peu moins orangée)
r=np.array(Image.open('/tmp/lec/main1.png').convert('RGBA')).astype(np.float32); f=lambda q:q[q[:,:,3]>200][:,:3].mean(0); g=f(r)/f(a); g=1+(g-1)*.75; a[:,:,:3]=np.clip(a[:,:,:3]*g,0,255); m=Image.fromarray(a.astype(np.uint8))
W=Image.new('RGBA',(1700,1700),(0,0,0,0)); W.alpha_composite(m,(0,0))
s=open('/home/claude/depot/marionnettes/cacasouille/paquet leger.js',encoding='utf8').read(); b=re.search(r'"pieces/profil/avant bras D\.png"\s*:\s*"data:image/\w+;base64,([^"]+)"',s).group(1); sl=Image.open(io.BytesIO(base64.b64decode(b))).convert('RGBA')
k=3.5; sl=sl.resize((int(sl.width*k),int(sl.height*k)),Image.LANCZOS); rg=np.random.default_rng(3); q=np.array(sl).astype(np.float32); h,w=q.shape[:2]; yy,xx=np.mgrid[0:h,0:w]
maille=(np.sin((xx+3*np.sin(yy/5))*np.pi/4.5)*.5+np.sin(yy*np.pi/3.5+xx*.35)*.5)*7+cv2.GaussianBlur(rg.normal(0,1,(h,w)).astype(np.float32),(0,0),1.2)*9; q[:,:,:3]=np.clip(q[:,:,:3]+maille[:,:,None],0,255); sl=Image.fromarray(q.astype(np.uint8))
sl=sl.transpose(Image.ROTATE_180); sl=sl.rotate(48,expand=True,resample=Image.BICUBIC); print(sl.size)
# ombre de la manche sur le poignet, puis la manche
px,py=612,520; om=Image.new('RGBA',W.size,(0,0,0,0)); al=sl.split()[3].filter(ImageFilter.GaussianBlur(16)); d=Image.new('RGBA',sl.size,(30,10,8,0)); d.putalpha(al.point(lambda v:int(v*.55))); om.alpha_composite(d,(px-26,py-20)); A=np.array(om); A[:,:,3]=np.minimum(A[:,:,3],np.array(W)[:,:,3]); W.alpha_composite(Image.fromarray(A)); W.alpha_composite(sl,(px,py))
W=W.crop((0,0,1560,1560)).resize((1040,1040),Image.LANCZOS); W.save(K+'main tourne.webp',quality=90,method=6); Z=Image.new('RGBA',W.size,(90,110,90,255)); Z.alpha_composite(W); Z.convert('RGB').resize((700,700)).save('/tmp/l.jpg')
