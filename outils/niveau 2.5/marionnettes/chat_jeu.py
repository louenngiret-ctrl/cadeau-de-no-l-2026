"""planche du chat lumineux pour le niveau 2.5 : mêmes pièces, même galop, même aspect que la vidéo 2.4"""
import numpy as np, cv2, math
from PIL import Image
from rigs import chat; from compo import gonfler, fantome; import jeu, plans5
D=chat(); OUT='/home/claude/cadeau-de-no-l-2026/assets/Le miroir de la Lune/chat lumineux.webp'; CW,CH=300,240; T=[]
def vig(v,po,ech,cx=.5,sol=22,sx=1):
    p=D[v]; S=2; A=np.array([[ech*sx*S,0,CW*S*cx-p.cx*ech*sx*S],[0,ech*S,(CH-sol)*S-p.sol*ech*S]]); o=p.rendu(po,A,CW*S,CH*S).astype('float32'); nx,ny=gonfler(o[...,3],9*S,2.2); g=fantome(o,0.,nx,ny,.95,1.8)
    ha=cv2.GaussianBlur(g[...,3],(0,0),7*S)[...,None]*np.array([.05,.62,.40],'float32')*.42; r=g[...,:3]+ha*(1-g[...,3:]*.8); a=np.clip(g[...,3:]*.92+cv2.GaussianBlur(g[...,3],(0,0),7*S)[...,None]*.10,0,1); q=np.dstack([r,a]); return cv2.resize(q,(CW,CH),interpolation=cv2.INTER_AREA)
hp=.150; hf=.082; hd=.100
for i in range(12): T.append(vig('profil',jeu.chat_galop(i/12,i/12/2.9),hp*1.0))          # 0 à 11 : galop de profil, regard à gauche
for i in range(8): T.append(vig('dos',plans5.dos_galop(i/8,i/8/2.9),hd))                     # 12 à 19 : galop de dos
def face(u):   # il vient vers nous : le corps se ramasse et bondit, les pattes avant se lancent l'une après l'autre
    a=2*math.pi*u; s=math.sin(a); e=max(0,s); r=max(0,-s); po={'corps':{'dy':-190*e+30*r,'sy':1-.05*r},'buste':{'sy':.92+.06*e},'tete':{'dy':60*r-30*e,'rot':4*math.sin(a+.6)}}
    for c,ph,sg in(('G',0,-1),('D',.9,1)): k=math.sin(a+ph); po['patte avant '+c]={'dy':-60*max(0,k),'sy':1-.34*max(0,-k),'rot':sg*(4+9*max(0,k))}; po['patte arriere '+c]={'sy':.86+.10*k,'rot':sg*4}
    for i in range(5): po[f'q{i+1}']={'rot':-6+10*math.sin(a*.5-.7*i)}
    return po
for i in range(8): T.append(vig('face',face(i/8),hf))                                         # 20 à 27 : galop de face
for i in range(4): T.append(vig('assis',{'tete':{'rot':[-3,0,3,0][i]},'q3':{'rot':[0,10,16,8][i]},'q2':{'rot':[0,4,8,4][i]}},.150))   # 28 à 31 : assis
W=np.vstack([np.hstack(T[r*8:r*8+8]) for r in range(4)]); a=W[...,3:]; rgb=np.clip(W[...,:3],0,1); al=np.maximum(np.clip(a,0,1),rgb.max(-1,keepdims=True)*.0+0); im=np.dstack([np.clip(rgb/np.maximum(al,.02),0,1),al])
Image.fromarray((np.dstack([rgb,al])*255).clip(0,255).astype('uint8')).save('/tmp/chat.png'); np.save('/tmp/chat.npy',np.dstack([rgb,al]).astype('float32'))
# couleurs prémultipliées dans deux images : lumière (sans alpha) et masque, le jeu les recompose
Image.fromarray((rgb*255).astype('uint8')).save(OUT,quality=88,method=6); Image.fromarray((al[...,0]*255).clip(0,255).astype('uint8')).save(OUT.replace('lumineux','lumineux masque'),quality=80,method=6)
b=np.array([.10,.085,.07]); Image.fromarray(((rgb+(1-al)*b)**(1/1.5)*255).clip(0,255).astype('uint8')).save('/tmp/chat.jpg',quality=88)
