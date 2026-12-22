# Loup et sanglier : pas de modèle assemblé sur la planche ; on assemble les pièces en haute définition d'après la posture validée (photo de référence de Louenn)
import cv2,numpy as np,sys; from pelage import *; from articuler import *; import modeles
S='/home/claude/sources/'
def assembler(f,L,H=2100,W=3700):
    """L : (pièce, x, y, pivot, rotation) ; du fond vers l'avant"""
    im,l,s=pieces(S+f); out=[]
    for i,x,y,piv,rot,*ec in L:
        ec=ec[0] if ec else 1.0
        X,Y,w,h,_=s[i]; m=cv2.erode(((l==i)&(im[...,3]>150)).astype(np.uint8),np.ones((5,5),np.uint8)); a=cv2.GaussianBlur(m.astype(np.float32),(0,0),1)[...,None]
        M=cv2.getRotationMatrix2D((float(piv[0]),float(piv[1])),-rot,1) if piv else np.float32([[1,0,0],[0,1,0]]); T=np.float32([[ec,0,x-X*ec],[0,ec,y-Y*ec],[0,0,1]]); M=(np.vstack([M,[0,0,1]])@T)[:2]
        p=cv2.warpAffine(np.dstack([im[...,:3]*a,a]).astype(np.float32),M,(W,H),flags=cv2.INTER_LINEAR); A=p[...,3:]; out.append(np.dstack([np.where(A>1e-3,p[...,:3]/np.maximum(A,1e-3),0),A*255]).clip(0,255).astype(np.uint8))
    return out
def fusion(L):
    o=np.zeros(L[0].shape,np.float32)
    for q in L: a=q[...,3:]/255.; o[...,:3]=q[...,:3]*a+o[...,:3]*(1-a); o[...,3:]=(a+o[...,3:]/255*(1-a))*255
    return o.astype(np.uint8)
if __name__=='__main__':
    f='Asset marionnette loup.png'
    P=assembler(f,[(22,1093,787,None,0),(33,1440,1215,None,0),(28,2230,1105,None,0),(21,774,758,(1290,1010),-26,.861),(24,713,769,(1290,1010),-26,.862),(23,2535,905,(2585,945),24)]); 
    tout=fusion([P[5],P[0],P[1],P[2],P[3]]); cri=P[4]; qu=P[5]; 
    from betes4 import guerir, poly
    c=tout[600:2000,500:3300].copy(); bosse=poly(c.shape[:2],[(690,100),(1130,100),(1130,262),(1000,256),(900,258),(800,272),(720,290),(690,296)]); c[...,3][bosse]=0
    c=guerir(c,[[(905,240),(935,420),(925,640),(800,760)],[(945,628),(1050,622),(1130,630),(1205,645)],[(935,640),(975,800)],[(1195,630),(1172,720),(1166,800)],[(1740,700),(1800,590),(1900,500),(2000,480),(2085,500)]],ep=34,pv=.4)
    tout=tout*0; tout[600:2000,500:3300]=c; cv2.imwrite('loup0.png',c); cv2.imwrite('loup cri.png',cri[600:2000,500:3300]); cv2.imwrite('loup queue.png',qu[600:2000,500:3300]); modeles.grille(tout[600:2000,500:3300],'loup',0.6)
    f='Asset marionnette sanglier.png'
    P=assembler(f,[(29,1164,843,(1820,1200),4),(38,1290,1405,None,0),(36,2040,1393,None,0),(28,899,855,(1360,1060),-26,.903),(27,879,842,(1360,1060),-26,.903),(32,2352,1052,None,0)])
    tout=fusion([P[5],P[0],P[1],P[2],P[3]]); cri=P[4]; qu=P[5]; 
    c=tout[600:2000,600:3000].copy(); c=guerir(c,[[(770,805),(880,795),(1000,800)],[(1470,810),(1600,800),(1660,800),(1650,860),(1720,935)]],ep=30,pv=.4)
    tout=tout*0; tout[600:2000,600:3000]=c; cv2.imwrite('sanglier0.png',c); cv2.imwrite('sanglier cri.png',cri[600:2000,600:3000]); cv2.imwrite('sanglier queue.png',qu[600:2000,600:3000]); modeles.grille(tout[600:2000,600:3000],'sanglier',0.65)
