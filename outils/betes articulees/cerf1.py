import cv2, numpy as np; from pelage import *
S='/home/claude/sources/'
im,l,s=pieces(S+'Asset marionette animaux cerf.png')
garde=[27,30,31,32,33,34,35,36,39,40,41,42,43,44,45]
corps=np.isin(l,garde)
A=im[...,3].copy(); B=im[...,:3].copy()
# parties blanches du trait de découpe (cou, raccords) : à refaire
hsv=cv2.cvtColor(B,cv2.COLOR_BGR2HSV)
blanc=(hsv[...,2]>205)&(hsv[...,1]<28)
bande=np.zeros_like(blanc); cv2.fillPoly(m:=np.zeros(blanc.shape,np.uint8),[np.array([[850,1010],[960,770],[1010,740],[1010,860],[960,1030],[880,1060]])],1); bande=m>0
opaque=(A>200)&corps&~(blanc&(cv2.dilate((m),np.ones((41,41),np.uint8))>0))
opaque&=~(blanc)  # liserés blancs aux raccords
opaque=cv2.morphologyEx(opaque.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
sil=cv2.morphologyEx(opaque,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(75,75)))
cv2.imwrite('/home/claude/captures/cerf sil.jpg',cv2.resize(np.dstack([sil*120+opaque*100]*3),None,fx=0.45,fy=0.45))
np.savez_compressed('cerf1.npz',opaque=opaque,sil=sil,l=l.astype(np.int16)); print(opaque.sum(),sil.sum())
