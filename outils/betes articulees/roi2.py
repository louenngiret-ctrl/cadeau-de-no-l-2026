import cv2, numpy as np; from pelage import *; from articuler import *
im,l,s=pieces('/home/claude/sources/Asset marionette roi cerf.png'); H,W=l.shape; B=im[...,:3]
v=lambda x,y:(1000+x/0.8,y/0.8)      # repère : aperçu « roi pose »
def pose(i,dx,dy,er=2):
    m=((l==i)&(im[...,3]>170)).astype(np.uint8); m=cv2.erode(m,np.ones((er*2+1,er*2+1),np.uint8)) if er else m
    M=np.float32([[1,0,dx],[0,1,dy]]); return cv2.warpAffine(B,M,(W,H),borderMode=cv2.BORDER_REPLICATE),cv2.warpAffine(m,M,(W,H))>0
C,mc=pose(3,0,0); T,mt=pose(1,38,115+3); T2,mf=pose(2,38+867,118-44); AV,ma=pose(5,0,-139); AR,mr=pose(4,-10,-127)
# la tête de face a la même coupe que celle de profil : on cale les deux coupes l'une sur l'autre
def coupe(m):
    ys,xs=np.where(m); return ys.max(),xs.max(),xs.min()
P=lambda pts:cv2.fillPoly(np.zeros((H,W),np.uint8),[np.array([[int(c) for c in v(*p)] for p in pts])],1)>0
E=lambda q:np.dstack([q,np.zeros((H,W),np.uint8)])
# photo entière : corps + tête + pattes proches ; les traits de coupe sont comblés
tout=np.zeros((H,W,3),np.uint8); dom=np.zeros((H,W),bool)
prA=ma&P([(520,1060),(640,1060),(640,1500),(505,1500),(522,1200)]); prR=mr&P([(958,1040),(1150,1030),(1150,1500),(1040,1500),(1060,1250)])
for X,m in [(AV,prA),(AR,prR),(C,mc),(T,mt)]: tout[m]=X[m]; dom|=m
plein=cv2.morphologyEx(dom.astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(31,31)))>0
zone=P([(235,740),(300,800),(420,770),(500,680),(470,640),(400,700),(240,760)])|P([(515,1060),(625,1060),(625,1110),(515,1110)])|P([(935,1070),(1080,1020),(1085,1070),(950,1090)])
zone|=P([(236,735),(236,805),(330,805),(330,735)]); sil=dom|(plein&zone)|P([(246,735),(249,800),(330,800),(330,735)]); trou=sil&~dom
# on élargit un peu le trou pour gommer le bord assombri des coupes
bord=cv2.dilate(trou.astype(np.uint8),np.ones((9,9),np.uint8))>0; trou=(bord&sil&zone); 
r=combler(tout,trou,sil,sil&~trou,pv=0.8,ph=0.2,niveaux=4,em=6); r=accorder(r,trou,sil,10)
photo=np.dstack([r,(sil*255).astype(np.uint8)]); voir(photo[0:2000,1000:2500],'/home/claude/captures/roi entier.jpg',0.7)
cv2.imwrite('roi photo.png',photo); cv2.imwrite('roi face.png',np.dstack([T2,(mf*255).astype(np.uint8)]))
D=Decoupe(v,0.5); C0=photo
# avant : épaule (570,960), coude (585,1075), genou (565,1262), boulet (560,1425)
D.piece('avant 1',C0,(560,950),'corps',30,poly=[(500,1090),(470,1000),(480,900),(545,860),(620,900),(640,1000),(626,1090),(570,1110),(525,1098)],disques=[(570,1085,44)],fondu=[(470,1085),(450,1000),(460,885),(545,840),(640,890),(662,1000),(645,1080)],f=52)
D.piece('avant 2',C0,(570,1085),'avant 1',29,poly=[(520,1090),(620,1085),(605,1180),(592,1262),(535,1268),(535,1190)],disques=[(570,1088,42),(565,1262,30)])
D.piece('avant 3',C0,(565,1262),'avant 2',28,poly=[(530,1262),(600,1262),(590,1420),(545,1420),(548,1330)],disques=[(565,1262,29),(566,1424,19)])
D.piece('avant 4',C0,(566,1424),'avant 3',27,poly=[(505,1424),(610,1424),(610,1500),(505,1500)],disques=[(566,1424,18)])
# arrière : hanche (1010,900), grasset (985,1030), jarret (1105,1195), boulet (1108,1420)
D.piece('arriere 1',C0,(1010,900),'corps',30,poly=[(935,1040),(925,960),(950,880),(1010,840),(1075,850),(1100,920),(1080,1000),(1072,1060),(1030,1110),(985,1085),(950,1062)],disques=[(1015,1035,56)],fondu=[(985,1110),(935,1068),(912,1030),(902,950),(932,862),(1010,815),(1090,830),(1118,915)],f=52)
D.piece('arriere 2',C0,(1015,1035),'arriere 1',29,poly=[(960,1060),(1072,1040),(1078,1110),(1122,1172),(1120,1210),(1082,1225),(1055,1180),(985,1100)],disques=[(1018,1045,48),(1095,1196,30)])
D.piece('arriere 3',C0,(1096,1196),'arriere 2',28,poly=[(1060,1190),(1122,1172),(1122,1300),(1128,1420),(1090,1420),(1088,1300)],disques=[(1095,1197,28),(1108,1420,19)])
D.piece('arriere 4',C0,(1108,1420),'arriere 3',27,poly=[(1060,1420),(1145,1420),(1145,1500),(1060,1500)],disques=[(1108,1420,18)])
ombre=(0.58,0.55,0.53)
for i,(par,z) in enumerate([('corps',8),('avant 1 loin',7),('avant 2 loin',6),('avant 3 loin',5)],1): D.copie(f'avant {i} loin',f'avant {i}',par,z,ombre,(-52,-8))
for i,(par,z) in enumerate([('corps',8),('arriere 1 loin',7),('arriere 2 loin',6),('arriere 3 loin',5)],1): D.copie(f'arriere {i} loin',f'arriere {i}',par,z,ombre,(-44,-8))
D.piece('corps',C0,(760,900),'racine',20,poly=[(230,740),(300,745),(400,700),(460,640),(520,670),(700,700),(1000,690),(1130,760),(1120,900),(1075,990),(1030,1045),(960,1048),(900,1030),(850,1064),(780,1078),(630,1070),(560,1088),(500,1088),(430,1062),(380,1020),(300,920),(240,830)],fondu=[(200,700),(300,715),(400,668),(470,612)],f=34)
# encolure haute et tête d'un seul tenant (profil, ou de face quand il regarde Romane), fondues dans l'encolure
D.piece('tete',C0,(400,800),'corps',26,poly=[(100,80),(760,80),(760,260),(470,440),(480,660),(500,700),(440,760),(330,820),(235,830),(200,700)],fondu=[(505,690),(440,775),(330,835),(225,845)],f=60)
F=np.dstack([T2,(mf*255).astype(np.uint8)]); ys,xs=np.where(mf); print('face',xs.min(),xs.max(),ys.min(),ys.max(),'profil',[ (np.where(mt)[k].min(),np.where(mt)[k].max()) for k in (1,0)])
D.piece('tete face',F,(400,800),'corps',25,fondu=[(515,690),(440,772),(330,828),(205,832)],f=46)
D.ecrire('Roi cerf','/home/claude/depot/marionnettes/roi-cerf',1490,740,extra={'bete':{'assiette':0,'amplitude':0.92,'debout':{'avant':[0,0,0,0],'avant loin':[6,-3,0,-2],'arriere':[6,1,-6,2],'arriere loin':[16,1,-12,2]}}})
