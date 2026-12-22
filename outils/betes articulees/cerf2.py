import cv2, numpy as np; from pelage import *
S='/home/claude/sources/'
im=cv2.imread(S+'Asset marionette animaux cerf.png',cv2.IMREAD_UNCHANGED); z=np.load('cerf1.npz'); op=z['opaque'].astype(np.uint8); l=z['l']
B=im[...,:3].copy(); H,W=op.shape
e=lambda x,y:(int(x/0.45),int(y/0.45))
pol=lambda pts:cv2.fillPoly(np.zeros((H,W),np.uint8),[np.array([e(*p) for p in pts])],1)>0
# éroder le bord des pièces le long des traits de découpe (halo du trait)
opE=cv2.erode(op,np.ones((5,5),np.uint8))>0
def pont(boite,sens,L=130):   # comble la silhouette entre deux morceaux, dans une boîte, à l'horizontale ou à la verticale
    x0,y0=e(*boite[:2]);x1,y1=e(*boite[2:]); k=cv2.getStructuringElement(cv2.MORPH_RECT,(L,1) if sens=='h' else (1,L))
    r=np.zeros_like(op); c=cv2.morphologyEx(op[max(0,y0-L):y1+L,max(0,x0-L):x1+L],cv2.MORPH_CLOSE,k); oy,ox=min(y0,L),min(x0,L); r[y0:y1,x0:x1]=c[oy:oy+y1-y0,ox:ox+x1-x0]; return r>0
sil=z['sil']>0; sil&=~(pol([(1262,440),(1300,440),(1300,500),(1262,500)])&~(op>0))
for b in [(545,400,610,600),(700,400,760,660),(880,415,945,640),(1080,410,1145,600)]: sil|=pont(b,'h')
sil|=pol([(436,322),(458,364),(470,372),(420,470),(398,462),(376,440)])
sil|=pol([(527,572),(560,592),(600,640),(660,650),(725,645),(730,600),(560,560)])
sil|=pol([(1055,614),(1090,596),(1120,570),(1160,560),(1215,662),(1150,640),(1110,626)])
# pattes : raccords
for b in [(540,740,570,770),(685,765,722,795),(515,860,545,885),(698,890,727,912),(1122,730,1175,760),(1078,870,1104,896),(1325,880,1356,902)]: sil|=pont(b,'v',90)
sil|=pol([(1200,655),(1262,640),(1270,660),(1215,680)]); sil|=pol([(1282,732),(1316,706),(1336,732),(1300,752)])
# calque « corps » : sans les pattes ; coupes en haut des pattes
ligneAv=pol([(500,655),(655,672),(668,668),(735,655),(735,980),(480,980)])
ligneAr=pol([(1040,628),(1108,622),(1150,632),(1200,690),(1262,650),(1300,650),(1400,980),(1000,980)])
corps=sil&~ligneAv&~ligneAr
dom=corps
bon=opE&corps
trou=corps&~bon
rgb=combler(B,trou,dom,bon,pv=1.2,ph=0.15,niveaux=5,em=7)
rgb=accorder(rgb,trou,dom)
corps=corps&~(l==33)
o=np.dstack([rgb,(corps*255).astype(np.uint8)]); cv2.imwrite('cerf corps.png',o)
# calque des pattes (proches et loin), chacune comblée à part
P={}
leg={'av loin':(pol([(500,600),(662,600),(662,700),(600,980),(480,980)]),[27,42,44]),'av':(pol([(662,600),(740,600),(740,980),(600,980),(662,760)]),[39,43]),
     'ar loin':(pol([(1040,560),(1175,560),(1180,760),(1130,980),(1000,980)]),[35,41,45]),'ar':(pol([(1175,600),(1300,600),(1400,980),(1180,980)]),[36,40])}
R=B.copy()
for k,(zone,ids) in leg.items():
    s=sil&zone&(ligneAv|ligneAr); 
    n,lab,st,_=cv2.connectedComponentsWithStats(s.astype(np.uint8)); s=lab==1+np.argmax(st[1:,4])
    b=opE&s&np.isin(l,ids); r=combler(B,s&~b,s,b,pv=0.5,ph=0.5,niveaux=4,em=6); r=accorder(r,s&~b,s,8); P[k]=np.dstack([r,(s*255).astype(np.uint8)]); cv2.imwrite(f'cerf {k}.png',P[k])
q=((l==33)&(op>0)); cv2.imwrite('cerf queue.png',np.dstack([B,(q*255).astype(np.uint8)]))
for i,n in [(21,'bois'),(23,'bois loin')]:
    q=cv2.erode(((l==i)&(im[...,3]>120)).astype(np.uint8),np.ones((3,3),np.uint8)); cv2.imwrite(f'cerf {n}.png',np.dstack([B,q*255]))
tout=np.zeros((H,W,4),np.uint8)
for q in [P['av loin'],P['ar loin'],o,P['av'],P['ar']]: m=q[...,3]>0; tout[m]=q[m]
voir(tout[500:,500:3100],'/home/claude/captures/cerf refait.jpg',0.72)
