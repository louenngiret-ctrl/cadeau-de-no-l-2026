import cv2, numpy as np; from pelage import *
im,l,s=pieces('/home/claude/sources/Asset marionette roi cerf.png'); H,W=l.shape; B=im[...,:3]
def pose(i,dx,dy):
    m=((l==i)&(im[...,3]>200)).astype(np.uint8); M=np.float32([[1,0,dx],[0,1,dy]]); return cv2.warpAffine(B,M,(W,H)),cv2.warpAffine(m,M,(W,H))>0
k=1/0.4948  # affichage 1900 px -> source
C,mc=pose(3,0,0); T,mt=pose(1,round(19*k),round(57*k)-6); AV,ma=pose(5,0,round(-66*k)-6); AR,mr=pose(4,round(-5*k),round(-60*k)-6)
tout=np.zeros((H,W,4),np.uint8)
for X,m in [(AV,ma),(AR,mr),(C,mc),(T,mt)]: tout[m]=np.dstack([X,np.full((H,W),255,np.uint8)])[m]
np.savez('roi1.npz',mc=mc,mt=mt,ma=ma,mr=mr); cv2.imwrite('roi corps0.png',C);cv2.imwrite('roi tete0.png',T);cv2.imwrite('roi av0.png',AV);cv2.imwrite('roi ar0.png',AR)
voir(tout[0:2100,1000:2500],'/home/claude/captures/roi pose.jpg',0.8)
