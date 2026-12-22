import cv2,numpy as np
S='/home/claude/sources/'
def modele(f,zone,flip,o,fx=1.0):
    im=cv2.imread(S+f,cv2.IMREAD_UNCHANGED); H,W=im.shape[:2]; m=np.zeros((H,W),np.uint8); m[int(zone[1]*H):int(zone[3]*H),int(zone[0]*W):int(zone[2]*W)]=1
    n,l,s,_=cv2.connectedComponentsWithStats(((im[...,3]>60)&(m>0)).astype(np.uint8)); i=1+np.argmax(s[1:,4]); x,y,w,h,_a=s[i]; q=60
    k=np.where(cv2.dilate((l==i).astype(np.uint8),np.ones((3,3),np.uint8))>0,im[...,3],0); c=np.dstack([im[...,:3],k])
    c=cv2.copyMakeBorder(c,q,q,q,q,cv2.BORDER_CONSTANT)[y:y+h+2*q,x:x+w+2*q]
    if flip: c=c[:,::-1].copy()
    cv2.imwrite(o+' modele.png',c); print(o,c.shape); return c
def grille(c,o,k,pas=100):
    a=c[...,3:]/255.; v=(c[...,:3]*a+np.array([160,60,200])*(1-a)).astype(np.uint8); v=cv2.resize(v,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
    for x in range(0,c.shape[1],pas): cv2.line(v,(int(x*k),0),(int(x*k),v.shape[0]),(255,255,255),1 if x%500 else 2); cv2.putText(v,str(x),(int(x*k)+2,12),0,.42,(255,255,0),1)
    for y in range(0,c.shape[0],pas): cv2.line(v,(0,int(y*k)),(v.shape[1],int(y*k)),(255,255,255),1 if y%500 else 2); cv2.putText(v,str(y),(2,int(y*k)+12),0,.42,(255,255,0),1)
    cv2.imwrite('/home/claude/captures/g '+o+'.jpg',v,[1,90])
if __name__=='__main__':
    for f,z,fl,o in [('Asset marionette animaux renard.png',(.54,.32,1,.8),0,'renard'),('Asset marionette animaux badger.png',(.55,.33,1,.8),1,'blaireau'),('Asset marionette animaux lapin.png',(.63,.17,1,.7),0,'lapin'),('Asset marionette animaux ours.png',(.69,.29,1,.7),1,'ours')]:
        c=modele(f,z,fl,o); grille(c,o,1500/c.shape[1])
