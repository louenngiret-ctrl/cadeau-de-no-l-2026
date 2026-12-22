import cv2,numpy as np; from pelage import *
im,l,s=pieces('/home/claude/sources/Asset marionette animaux ours.png'); n=len(s)
def comp(x,y,w,h): return 1+int(np.argmin([abs(s[k][0]-x)+abs(s[k][1]-y)+abs(s[k][2]-w)+abs(s[k][3]-h) for k in range(1,n)]))
kt,kj=comp(2357,1429,742,635),comp(2730,2074,311,301); H,W=l.shape
def cal(k): return np.dstack([im[...,:3],np.where(cv2.dilate((l==k).astype(np.uint8),np.ones((3,3),np.uint8))>0,im[...,3],0)]).astype(np.float32)
T=cal(kt); J=cal(kj); Mr=cv2.getRotationMatrix2D((2855,2090),-7,1); Mr[0,2]+=-4; Mr[1,2]+=-196; a=J[...,3:]/255; J2=cv2.warpAffine(np.dstack([J[...,:3]*a,a]),Mr,(W,H)); ta=T[...,3:]/255
A=ta+J2[...,3:]*(1-ta); C=(T[...,:3]*ta+J2[...,:3]*(1-ta))/np.maximum(A,1e-3); o=np.dstack([C,A*255])[1400:2280,2330:3130].clip(0,255).astype(np.uint8)
t=(T[...,3][1400:2280,2330:3130]>120); j=(J2[...,3][1400:2280,2330:3130]>.5); dom=o[...,3]>120
# couture joue / mâchoire : une bande de pelage refaite, et le petit jour comblé
cou=cv2.dilate(t.astype(np.uint8),np.ones((25,25),np.uint8))>0; cou&=cv2.dilate((j&~t).astype(np.uint8),np.ones((25,25),np.uint8))>0
zone=np.zeros(t.shape,np.uint8); cv2.fillPoly(zone,[np.array([[380,495],[520,490],[535,520],[470,560],[445,700],[360,700]])],1)
jour=(cv2.morphologyEx(dom.astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61)))>0)&(zone>0)&~dom
dom2=dom|jour; trou=((cou&(zone>0)&dom)|jour)
src=np.zeros(t.shape,np.uint8); cv2.fillPoly(src,[np.array([[250,380],[560,400],[560,500],[560,760],[420,760],[330,640],[200,640]])],1)
r=combler(o[...,:3],trou,dom2,(src>0)&dom&~trou,pv=.3,ph=.2,niveaux=4,em=7); r=accorder(r,trou,dom2,10,.8); o=np.dstack([r,np.where(jour,255,o[...,3]).astype(np.uint8)])
cv2.imwrite('ours tete cri.png',o); voir(o,'/home/claude/captures/ours gueule.jpg',1,(140,161,147))
