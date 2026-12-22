import sys; sys.path.insert(0,'rig')
import cv2,numpy as np
from grille import modele,grille
V=[cv2.copyMakeBorder(grille(modele('v',v,2275)),0,30,0,30,cv2.BORDER_CONSTANT) for v in ['3-4','profil','dos']]
im=cv2.imread('violetta_face/original.png',-1); print(im.shape)
H=max(i.shape[0] for i in V); V=[cv2.copyMakeBorder(i,0,H-i.shape[0],0,0,cv2.BORDER_CONSTANT) for i in V]
o=np.hstack(V); cv2.imwrite('vues/grille_v.jpg',cv2.resize(o,None,fx=.55,fy=.55,interpolation=cv2.INTER_AREA))
# planches avec grille en coordonnees 1300
U="/mnt/user-data/uploads/Vidéo Noël 2026/02 Assets prêts/Personnages et ennemis/Sous sol chad city/"
def pl(f,o,x0,y0,x1,y1):
    im=cv2.imread(U+f,-1); k=1300/im.shape[1]; a=im[:,:,3:]/255.; v=(im[:,:,:3]*a+np.array([150,130,110])*(1-a)).astype(np.uint8)
    v=cv2.resize(v,None,fx=k*1.7,fy=k*1.7,interpolation=cv2.INTER_AREA)
    for x in range(0,1300,50): cv2.line(v,(int(x*1.7),0),(int(x*1.7),v.shape[0]),(0,255,255) if x%100==0 else (90,200,200),1)
    for y in range(0,1150,50): cv2.line(v,(0,int(y*1.7)),(v.shape[1],int(y*1.7)),(0,255,255) if y%100==0 else (90,200,200),1)
    for x in range(x0-x0%100,x1,100):
        for y in range(y0-y0%100+100,y1,200): cv2.putText(v,f'{x},{y}',(int(x*1.7)+2,int(y*1.7)-2),0,.42,(0,0,255),1)
    cv2.imwrite(o,v[int(y0*1.7):int(y1*1.7),int(x0*1.7):int(x1*1.7)])
pl("Asset marionnette chevaliers vue de Côté.png",'vues/g_c_profil.jpg',470,20,1170,1120)
pl("Asset marionette guerrière violetta - vue de côté.png",'vues/g_v_profil.jpg',440,10,1170,1120)
pl("Asset marionnette chevaliers vue de dos.png",'vues/g_c_dos.jpg',470,0,1120,1120)
pl("Asset marionette guerrière violetta - vue de dos.png",'vues/g_v_dos.jpg',420,0,1100,1120)
pl("Asset marionnette chevaliers vue de 3-4.png",'vues/g_c_34.jpg',520,30,1110,1080)
pl("Asset marionette guerrière violetta - vue de 3-4.png",'vues/g_v_34.jpg',320,20,940,1140)
pl("Asset marionnette chevaliers vue de Face.png",'vues/g_c_face.jpg',350,0,980,1120)
