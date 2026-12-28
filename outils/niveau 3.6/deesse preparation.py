import cv2,numpy as np
P="/mnt/user-data/uploads/Vidéo Noël 2026/02 Assets prêts/Refuge de la déesse/Partie 1 2D/asset Photo image du jeu/Asset marionnete projection déese romanus.png"
im=cv2.imdecode(np.fromfile(P,np.uint8),cv2.IMREAD_UNCHANGED); im=cv2.resize(im,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA); cv2.imwrite('deesse/demi.png',im)
def vue(x0,y0,x1,y1,n,k=1):
    q=im[y0:y1,x0:x1]; al=q[...,3:]/255.; r=(q[...,:3]*al+np.array([70,40,20])*(1-al)).astype(np.uint8); r=cv2.resize(r,None,fx=k,fy=k)
    for g in range((x0//50+1)*50,x1,50): cv2.line(r,(int((g-x0)*k),0),(int((g-x0)*k),r.shape[0]),(120,120,120) if g%100 else (200,200,200),1); cv2.putText(r,str(g),(int((g-x0)*k)+1,10),0,.35,(255,255,255),1) if g%100==0 else 0
    for g in range((y0//50+1)*50,y1,50): cv2.line(r,(0,int((g-y0)*k)),(r.shape[1],int((g-y0)*k)),(120,120,120) if g%100 else (200,200,200),1); cv2.putText(r,str(g),(1,int((g-y0)*k)-1),0,.35,(255,255,255),1) if g%100==0 else 0
    cv2.imwrite('deesse/'+n+'.jpg',r)
vue(170,100,1260,1400,'z1'); vue(1340,100,1960,1400,'z2',1.3); vue(2100,140,3200,1360,'z3')
