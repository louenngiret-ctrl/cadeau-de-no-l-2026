# Monte les marionnettes des chevaliers et de Violetta (vues face, 3-4, profil, dos) depuis les planches de Louenn.
import cv2, numpy as np, json, os, sys, base64
U="/mnt/user-data/uploads/Vidéo Noël 2026/02 Assets prêts/Personnages et ennemis/Sous sol chad city/"
P={'c face':"Asset marionnette chevaliers vue de Face.png",'c profil':"Asset marionnette chevaliers vue de Côté.png",'c dos':"Asset marionnette chevaliers vue de dos.png",'c 3-4':"Asset marionnette chevaliers vue de 3-4.png",
   'v profil':"Asset marionette guerrière violetta - vue de côté.png",'v dos':"Asset marionette guerrière violetta - vue de dos.png",'v 3-4':"Asset marionette guerrière violetta - vue de 3-4.png"}
_c={}
def planche(k):
    if k not in _c:
        im=cv2.imread(U+P[k],cv2.IMREAD_UNCHANGED); a=im[:,:,3]
        n,lab,st,ce=cv2.connectedComponentsWithStats((a>40).astype(np.uint8),connectivity=8); _c[k]=(im,lab,st)
    return _c[k]
def piece(k,i,marge=6):
    im,lab,st=planche(k); x,y,w,h,s=st[i]; X0=max(0,x-marge);Y0=max(0,y-marge);X1=min(im.shape[1],x+w+marge);Y1=min(im.shape[0],y+h+marge)
    c=im[Y0:Y1,X0:X1].copy(); m=(lab[Y0:Y1,X0:X1]==i).astype(np.uint8); m=cv2.dilate(m,np.ones((5,5),np.uint8)); c[:,:,3]=np.where(m>0,c[:,:,3],0)
    return c,X0,Y0
def nettoyer(c):   # couleur des bords : on propage la couleur opaque sous les pixels transparents (pas de lisere)
    a=c[:,:,3]; sol=(a>200).astype(np.uint8); rgb=c[:,:,:3].copy()
    inv=(sol==0).astype(np.uint8)
    d,lab=cv2.distanceTransformWithLabels(inv,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    ys,xs=np.where(sol>0); t=np.zeros((lab.max()+1,3),np.uint8); t[lab[ys,xs]]=rgb[ys,xs]
    m=(inv>0)&(d<24); rgb[m]=t[lab[m]]; out=c.copy(); out[:,:,:3]=rgb; return out
def masque(c,pts,garder=True,flou=1):   # garde (ou retire) l'interieur d'un polygone, coordonnees de la piece
    m=np.zeros(c.shape[:2],np.uint8); cv2.fillPoly(m,[np.array(pts,np.int32)],255,cv2.LINE_AA)
    if not garder: m=255-m
    o=c.copy(); o[:,:,3]=(o[:,:,3].astype(np.uint16)*m//255).astype(np.uint8); return o
