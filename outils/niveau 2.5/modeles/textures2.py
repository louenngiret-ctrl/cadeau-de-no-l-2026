import cv2,numpy as np,os
X='/home/claude/film/tex/'; K='/home/claude/cadeau-de-no-l-2026/assets/Le miroir de la Lune/'
def ec(n,im,q=84): cv2.imwrite(K+n+'.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q]); print(n,im.shape,round(os.path.getsize(K+n+'.webp')/1e3),'ko')
def p(k,nom,t,ru,clair=1.):
    r=lambda f:cv2.resize(cv2.imread(X+f'{k} {k}_{f}_4k.png'),(t,t),interpolation=cv2.INTER_AREA); d,n,u=r('diff'),r('nor_gl'),r(ru); ec(nom,np.clip(d.astype('f4')*clair,0,255).astype('u1')); ec(nom+' relief',np.dstack([u[:,:,0],n[:,:,1],n[:,:,2]]))
p('ornate_war_hammer','marteau',512,'roughness' if os.path.exists(X+'ornate_war_hammer ornate_war_hammer_roughness_4k.png') else 'rough',1.2); p('Chandelier_01','lustre',512,'roughness',1.5); p('marble_bust_01','buste',512,'rough')
# la salle de collection vue depuis le passage (vidéo 2.4), très floue : le raccord
os.system('ffmpeg -v error -y -ss 0.05 -i /home/claude/film/plans5/a27.mp4 -frames:v 1 /tmp/a27.png'); i=cv2.imread('/tmp/a27.png'); h,w=i.shape[:2]; c=i[int(h*.10):int(h*.98),int(w*.14):int(w*.60)]; c=cv2.resize(c,(720,int(720*c.shape[0]/c.shape[1])),interpolation=cv2.INTER_AREA); c=cv2.GaussianBlur(c,(0,0),5); ec('salle de collection',np.clip(c.astype('f4')*1.5,0,255).astype('u1'),80); cv2.imwrite('/tmp/sc.jpg',c)
