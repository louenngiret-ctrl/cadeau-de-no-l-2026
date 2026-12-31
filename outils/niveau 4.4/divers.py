from boss import *
import os
D='/home/claude/depot/assets/Le monde des souvenirs/'
def ec(n,im,q=90):
    p=im.copy().astype('f4'); ok,b=cv2.imencode('.webp',p.clip(0,255).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,q]); b.tofile(D+n+'.webp'); print(n,im.shape,len(b)//1024,'Ko')
def red(im,s):
    pm=im.astype('f4'); pm[...,:3]*=pm[...,3:]/255; pm=cv2.resize(pm,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); a=pm[...,3:]; pm[...,:3]=np.where(a>0,pm[...,:3]*255/np.maximum(a,1),0); return pm
# --- le médaillon des merveilles (planche de Louenn) : entier, moitié lune, moitié soleil
b="/mnt/user-data/uploads/Vidéo Noël 2026/02 Assets prêts/Niveau Final/"; a=cv2.imdecode(np.fromfile(b+'Asset Medaillons des merveils (sans chaine, entier et séparé).png','uint8'),-1)
R,l=comps(a,20000); print(R)
for n,r in zip(('medaillon','medaillon lune','medaillon soleil'),R): x,y,w,h=r[:4]; ec(n,red(net(a[y-4:y+h+4,x-4:x+w+4]),.75))
# --- Nhal'Zorath
a=lire("Asset marionette - Nhal'Zorath.png"); R,l=comps(a,2500)
V=Vue("Asset marionette - Nhal'Zorath",0,0); 
x,y,w,h=R[1][:4]; t=a[y-6:y+h+4,x-6:x+w+6].copy(); ec('plateau/nhal tete',red(t,.8)); 
for n,i in (('nhal corps',3),('nhal bras G',4),('nhal bras D',5)): ec('plateau/'+n,red(V.pc(i),.8))
x,y,w,h=R[2][:4]; ec('plateau/nhal oeil',red(a[y-3:y+h+3,x-3:x+w+3],.8)); print('tete',R[1],'oeil',R[2])
# --- Émilien : le corps de la planche ; sa tête est un sac en papier (personnage inventé)
V=Vue('Asset marionnette - Emilien',0,0)
for n,i in (('emilien corps',2),('emilien bras G',3),('emilien bras D',4)): ec('plateau/'+n,red(V.pc(i),.8))
cou=V.pc(1); print('tete emilien',cou.shape)
