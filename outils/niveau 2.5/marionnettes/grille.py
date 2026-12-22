import cv2,numpy as np,sys
U="/mnt/user-data/uploads/Vidéo Noël 2026/02 Assets prêts/Personnages et ennemis/Sous sol chad city/"
B={'c':("Asset marionnette chevaliers model.png",{'face':(124,852,602,1509),'3-4':(790,852,562,1506),'profil':(1451,852,323,1503),'dos':(2379,852,596,1488)},2275/1509),
   'v':("Asset marionette guerrière violetta - Model (1).png",{'3-4':(708,388,543,1460),'profil':(1347,389,312,1455),'dos':(2245,389,577,1440)},None)}
def modele(q,v,T):
    f,b,_=B[q]; im=cv2.imread(U+f,-1); x,y,w,h=b[v]; c=im[y:y+h,x:x+w]; k=T/h; c=cv2.resize(c,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC); a=c[:,:,3:]/255.; return (c[:,:,:3]*a+np.array([150,130,110])*(1-a)).astype(np.uint8)
def grille(im,pas=100):
    im=im.copy(); h,w=im.shape[:2]
    for x in range(0,w,pas): cv2.line(im,(x,0),(x,h),(0,255,255) if x%500==0 else (90,200,200),1); cv2.putText(im,str(x),(x+2,18),0,.6,(0,0,255),2)
    for y in range(0,h,pas): cv2.line(im,(0,y),(w,y),(0,255,255) if y%500==0 else (90,200,200),1); cv2.putText(im,str(y),(2,y+18),0,.6,(0,0,255),2)
    return im
if __name__=='__main__':
    V=[]
    for q,vs,T in [('c',['face','3-4','profil','dos'],2275)]:
        for v in vs: V.append(cv2.copyMakeBorder(grille(modele(q,v,T)),0,30,0,30,cv2.BORDER_CONSTANT))
    H=max(i.shape[0] for i in V); V=[cv2.copyMakeBorder(i,0,H-i.shape[0],0,0,cv2.BORDER_CONSTANT) for i in V]
    o=np.hstack(V); print(o.shape); cv2.imwrite('vues/grille_c.jpg',cv2.resize(o,None,fx=.55,fy=.55,interpolation=cv2.INTER_AREA))
