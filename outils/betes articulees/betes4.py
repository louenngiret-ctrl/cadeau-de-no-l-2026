# Renard, ours, blaireau, lapin : découpés directement dans les modèles assemblés de Louenn (haute définition)
import cv2, numpy as np, json, sys, os; from pelage import *; from articuler import *
S='/home/claude/sources/'; M='/home/claude/depot/marionnettes/'; IDV=lambda x,y:(float(x),float(y))
def charger(o): return cv2.imread(o+' modele.png',cv2.IMREAD_UNCHANGED)
def poly(sh,pts): return cv2.fillPoly(np.zeros(sh,np.uint8),[np.array(pts,np.int32)],1)>0
def guerir(im, coutures, ep=13, ajout=(), pv=.6):
    """efface les fils clairs des raccords (coutures) et comble les creux (ajout : polygones)"""
    sh=im.shape[:2]; dom=im[...,3]>110; t=np.zeros(sh,np.uint8)
    for c in coutures: cv2.polylines(t,[np.array(c,np.int32)],False,1,ep)
    A=np.zeros(sh,bool)
    for p in ajout: A|=poly(sh,p)
    trou=((t>0)&dom)|(A&~dom); dom2=dom|A
    if not trou.any(): return im
    r=combler(im[...,:3],trou,dom2,dom&~(cv2.dilate(t,np.ones((5,5),np.uint8))>0),pv=pv,ph=.25,niveaux=4,em=6); r=accorder(r,trou,dom2,8,.8)
    return np.dstack([r,np.where(A,255,im[...,3]).astype(np.uint8)])
def piece_planche(f,i,taille,flip):   # une pièce de la planche, à la taille qu'elle a sur le modèle
    im,l,s=pieces(S+f); x,y,w,h,_=s[i]; c=im[y:y+h,x:x+w].copy(); c[...,3]=np.where(l[y:y+h,x:x+w]==i,c[...,3],0)
    if flip: c=c[:,::-1].copy()
    a=c[...,3:].astype(np.float32)/255; p=cv2.resize(np.dstack([c[...,:3]*a,a]).astype(np.float32),taille,interpolation=cv2.INTER_AREA); A=p[...,3:]
    return np.dstack([np.where(A>1e-3,p[...,:3]/np.maximum(A,1e-3),0),A*255]).clip(0,255).astype(np.uint8)
def composante(f,x,y,w,h):
    _,l,s=pieces(S+f); d=[abs(s[k][0]-x)+abs(s[k][1]-y)+abs(s[k][2]-w)+abs(s[k][3]-h) for k in range(1,len(s))]; return 1+int(np.argmin(d))
def caler(mod,pc,cx,cy,r=70):   # recale une pièce sur le modèle autour de (cx,cy)
    H,W=pc.shape[:2]; B=260; m=cv2.copyMakeBorder(mod,B,B,B,B,cv2.BORDER_CONSTANT)[...,:3].astype(np.float32); x0,y0=max(0,int(cx-r+B)),max(0,int(cy-r+B)); z=m[y0:y0+H+2*r,x0:x0+W+2*r]
    ma=np.dstack([(pc[...,3]>200).astype(np.float32)]*3); res=cv2.matchTemplate(z,pc[...,:3].astype(np.float32),cv2.TM_SQDIFF,mask=ma); _,_,loc,_=cv2.minMaxLoc(res); return x0+loc[0]-B,y0+loc[1]-B
def poser_sur(sh,pc,x,y):
    o=np.zeros(sh[:2]+(4,),np.uint8); H,W=pc.shape[:2]; X0,Y0=max(0,x),max(0,y); X1,Y1=min(sh[1],x+W),min(sh[0],y+H); o[Y0:Y1,X0:X1]=pc[Y0-y:Y1-y,X0-x:X1-x]; return o
OMB=(0.60,0.57,0.55)
def loins(D,av,ar,dav,dar,omb=OMB,epaule=None):
    for base,n,d in (('avant',av,dav),('arriere',ar,dar)):
        prec=None
        if epaule and base=='avant':   # l'épaule du fond, plus étroite : seule son avancée se voit
            D.piece('avant 1 loin',epaule[0],epaule[1],'corps',8,poly=epaule[2],disques=epaule[3],sombre=np.array(omb),depl=d); prec=1; n=n[1:]
        for k,i in enumerate(n): D.copie(f'{base} {i} loin',f'{base} {i}','corps' if prec is None else f'{base} {prec} loin',8-k,omb,d); prec=i
def renard():
    R=charger('renard')
    R=guerir(R,[[(538,262),(520,320),(470,390),(400,438)],[(600,772),(660,783),(740,768)],[(1160,775),(1230,795),(1320,790),(1400,760)],[(1480,400),(1482,470),(1476,600)]])
    D=Decoupe(IDV,0.34)
    D.piece('avant 1',R,(690,580),'corps',30,poly=[(585,770),(575,640),(610,520),(690,470),(770,520),(790,640),(745,740),(735,800),(612,800)],disques=[(670,775,58)],fondu=[(570,770),(548,640),(590,500),(690,440),(790,495),(816,640),(775,735)],f=62)
    D.piece('avant 2',R,(668,775),'avant 1',29,poly=[(606,770),(738,770),(712,880),(690,1000),(612,1010),(612,880)],disques=[(668,778,56),(652,1000,36)])
    D.piece('avant 3',R,(652,1000),'avant 2',28,poly=[(610,1000),(692,1000),(660,1090),(640,1125),(500,1125),(500,1060),(600,1050)],disques=[(652,1000,35)])
    D.piece('arriere 1',R,(1330,545),'corps',30,poly=[(1130,740),(1140,600),(1200,480),(1330,420),(1430,470),(1455,600),(1420,720),(1330,800),(1240,830),(1180,815)],disques=[(1245,745,78)],fondu=[(1105,760),(1112,590),(1180,450),(1330,385),(1455,440),(1490,600),(1450,735)],f=66)
    D.piece('arriere 2',R,(1250,750),'arriere 1',29,poly=[(1165,760),(1325,770),(1312,850),(1350,920),(1330,975),(1250,960),(1230,880),(1185,830)],disques=[(1250,760,68),(1305,935,40)])
    D.piece('arriere 3',R,(1308,935),'arriere 2',28,poly=[(1262,935),(1352,930),(1330,1000),(1225,1115),(1080,1125),(1080,1060),(1190,1050),(1250,985)],disques=[(1306,936,39)])
    loins(D,(1,2,3),(1,2,3),(105,-10),(85,-10))
    D.piece('corps',R,(960,520),'racine',20,poly=[(452,150),(700,300),(1470,300),(1500,420),(1490,600),(1440,690),(1370,760),(1290,770),(1200,740),(1140,690),(1040,692),(920,718),(760,735),(700,760),(620,745),(560,715),(440,600),(400,520)],disques=[(515,420,135)])
    D.piece('queue',R,(1500,470),'corps',19,poly=[(1440,380),(1520,390),(2040,700),(2040,860),(1800,830),(1480,620),(1440,560)],disques=[(1490,500,95)],fondu=[(1420,330),(1425,640)],f=60)
    ct=[(560,190),(640,300),(560,470),(500,600),(420,640)]
    D.piece('tete calme',R,(500,400),'corps',26,poly=[(30,30),(520,30),(560,250),(600,320),(520,470),(450,580),(330,560),(200,460),(20,460)],fondu=ct,f=95)
    f='Asset marionette animaux renard.png'; im,l,s=pieces(S+f)
    k=composante(f,1196,704,556,487); print('tête renard',tuple(s[k])); pc=piece_planche(f,k,(569,496),False); x,y=caler(R,pc,55,60); print('cri',x,y); D.piece('tete cri',poser_sur(R.shape,pc,x,y),(500,400),'corps',27,fondu=ct,f=95)
    D.ecrire('Renard',M+'renard',1112,960,extra={'bete':{'assiette':0,'amplitude':0.95,'debout':{'avant':[0,0,0,0],'avant loin':[-6,3,0,0],'arriere':[0,0,0,0],'arriere loin':[-9,4,-3,0]}}})
def ours():
    R=charger('ours')
    R=guerir(R,[[(372,300),(330,350),(312,362)],[(366,505),(420,538),(500,556)],[(510,575),(600,578),(660,565),(700,535)],[(335,604),(370,606)],[(860,560),(930,568),(1000,563)],[(1015,590),(1080,597),(1160,570),(1215,530)]],ep=11)
    D=Decoupe(IDV,0.62)
    D.piece('avant 1',R,(590,390),'corps',30,poly=[(478,560),(470,430),(500,320),(590,270),(680,330),(710,440),(712,560),(690,600),(580,605),(520,585)],disques=[(638,560,68)],fondu=[(455,585),(445,420),(478,300),(590,240),(705,310),(738,440),(738,545)],f=62)
    D.piece('avant 2',R,(638,565),'avant 1',29,poly=[(566,560),(714,540),(705,640),(692,730),(585,735),(588,650)],disques=[(640,568,66),(638,715,48)])
    D.piece('avant 3',R,(640,712),'avant 2',28,poly=[(586,712),(694,712),(668,760),(650,790),(495,790),(495,740),(560,730)],disques=[(638,714,47)])
    D.piece('arriere 1',R,(1115,420),'corps',30,poly=[(1000,580),(990,440),(1030,330),(1120,290),(1200,340),(1232,470),(1225,560),(1170,625),(1080,615)],disques=[(1140,560,80)],fondu=[(975,600),(962,430),(1005,305),(1120,258),(1228,315),(1262,470)],f=62)
    D.piece('arriere 2',R,(1140,565),'arriere 1',29,poly=[(1065,590),(1232,520),(1262,620),(1292,680),(1260,730),(1190,720),(1120,650)],disques=[(1142,575,64),(1238,690,46)])
    D.piece('arriere 3',R,(1240,690),'arriere 2',28,poly=[(1175,690),(1295,680),(1280,740),(1235,785),(1125,785),(1125,735),(1165,715)],disques=[(1238,692,45)])
    loins(D,(1,2,3),(1,2,3),(-84,-8),(-120,-12),(0.58,0.55,0.53),epaule=(R,(590,390),[(540,520),(530,420),(570,330),(690,420),(712,560),(690,590),(600,590)],[(638,560,66)]))
    D.piece('corps',R,(720,320),'racine',20,poly=[(330,80),(1250,40),(1250,430),(1222,520),(1150,570),(1050,570),(990,552),(900,535),(800,522),(700,508),(640,540),(560,545),(505,500),(455,430),(380,398),(330,372)],disques=[(400,245,140)])
    ct=[(430,60),(452,200),(430,320),(360,410)]
    D.piece('tete calme',R,(395,240),'corps',26,poly=[(20,60),(420,60),(445,200),(420,320),(355,400),(150,380),(20,360)],fondu=ct,f=92)
    f='Asset marionette animaux ours.png'; k=composante(f,2357,1429,742,635); pc=piece_planche(f,k,(371,376),True)
    # gueule ouverte : tête sans mâchoire + mâchoire de la planche (pièce 83), posée dessous
    x,y=caler(R,pc,1353-60-871-371+0,60+0)   # même tête que la version sans mâchoire : on cale celle-ci, puis on pose la tête complète au même endroit
    G=cv2.imread('ours tete cri.png',cv2.IMREAD_UNCHANGED); kx=371/742.; ky=376/635.; k0=(kx+ky)/2; g=G[:,::-1].astype(np.float32); al=g[...,3:]/255
    gp=cv2.resize(np.dstack([g[...,:3]*al,al]),None,fx=k0,fy=k0,interpolation=cv2.INTER_AREA); AA=gp[...,3:]; g2=np.dstack([np.where(AA>1e-3,gp[...,:3]/np.maximum(AA,1e-3),0),AA*255]).clip(0,255).astype(np.uint8)
    dxs=(2330+800-(2357+742))*k0; dys=(1429-1400)*k0; T=poser_sur(R.shape,g2,int(round(x-dxs)),int(round(y-dys))); D.piece('tete cri',T,(395,240),'corps',27,fondu=ct,f=92)
    D.ecrire('Ours',M+'ours',782,680,extra={'bete':{'assiette':0,'amplitude':0.8,'haut':0.5,'debout':{'avant':[0,0,0,0],'avant loin':[16,2,-3,0],'arriere':[0,0,0,0],'arriere loin':[14,-6,2,0]}}})
def blaireau():
    R=charger('blaireau')
    R=guerir(R,[[(525,195),(480,300),(405,380)],[(535,615),(600,655),(680,678)],[(700,700),(780,732),(870,725)],[(1290,690),(1360,717),(1440,708)],[(1490,740),(1560,750),(1640,700),(1665,670)]])
    D=Decoupe(IDV,0.26)
    D.piece('avant 1',R,(790,560),'corps',30,poly=[(690,700),(680,580),(730,480),(810,450),(890,520),(900,620),(880,720),(800,760),(710,745)],disques=[(785,700,82)],fondu=[(660,720),(650,570),(705,450),(810,415),(920,495),(935,640)],f=66)
    D.piece('avant 2',R,(785,710),'avant 1',29,poly=[(690,700),(870,690),(830,790),(790,860),(690,850),(700,780)],disques=[(785,712,78),(735,835,46)])
    D.piece('avant 3',R,(735,835),'avant 2',28,poly=[(682,830),(800,830),(770,880),(740,905),(590,905),(590,860),(660,845)],disques=[(735,835,45)])
    D.piece('arriere 1',R,(1570,560),'corps',30,poly=[(1450,720),(1445,580),(1500,480),(1590,450),(1660,520),(1680,640),(1660,720),(1590,770),(1500,760)],disques=[(1580,690,84)],fondu=[(1420,740),(1412,570),(1475,450),(1590,412),(1692,490),(1715,640)],f=66)
    D.piece('arriere 2',R,(1580,695),'arriere 1',29,poly=[(1500,750),(1660,660),(1722,740),(1715,810),(1640,815),(1590,790)],disques=[(1590,705,72),(1672,785,44)])
    D.piece('arriere 3',R,(1675,785),'arriere 2',28,poly=[(1625,780),(1722,770),(1705,860),(1680,925),(1565,925),(1565,885),(1625,865)],disques=[(1672,787,44)])
    loins(D,(1,2,3),(1,2,3),(-120,-18),(-190,-18))
    D.piece('corps',R,(1080,420),'racine',20,poly=[(430,60),(1500,60),(1720,250),(1880,560),(1850,720),(1690,560),(1660,640),(1560,700),(1420,690),(1290,660),(1190,672),(960,655),(900,672),(780,690),(680,660),(560,640),(545,560),(500,480),(420,400),(400,300)],disques=[(560,280,170)])
    ct=[(600,70),(610,220),(570,360),(470,500)]
    D.piece('tete calme',R,(540,270),'corps',26,poly=[(20,20),(590,20),(600,220),(560,350),(460,460),(300,380),(20,400)],fondu=ct,f=110)
    f='Asset marionette animaux badger.png'; im,l,s=pieces(S+f); hs=[k for k in range(1,len(s)) if s[k][4]>60000 and 0.33<s[k][0]/4426<0.5 and s[k][1]>1300 and s[k][2]>350]; print('têtes blaireau',[tuple(s[k]) for k in hs])
    k=max(hs,key=lambda k:s[k][1]); pc=piece_planche(f,k,(511,362),True); x,y=caler(R,pc,60,60); print(x,y); D.piece('tete cri',poser_sur(R.shape,pc,x,y),(540,270),'corps',27,fondu=ct,f=110)
    D.ecrire('Blaireau',M+'blaireau',912,900,extra={'bete':{'assiette':0,'amplitude':0.72,'haut':0.5,'debout':{'avant':[0,0,0,0],'avant loin':[9,2,0,0],'arriere':[0,0,0,0],'arriere loin':[12,-4,0,0]}}})
def lapin():
    R=charger('lapin')
    R=guerir(R,[[(445,480),(430,560),(385,650),(290,712)],[(395,925),(440,945),(495,955)],[(550,975),(620,990),(665,980)],[(1220,985),(1290,970),(1335,930)],[(970,955),(1040,960),(1110,945)]],ajout=[[(425,420),(470,470),(510,505),(450,540),(420,500)],[(262,705),(330,690),(300,760)]])
    D=Decoupe(IDV,0.2)
    D.piece('avant 1',R,(600,790),'corps',30,poly=[(530,960),(500,830),(540,730),(620,700),(690,760),(700,880),(670,1000),(560,1000)],disques=[(605,940,62)],fondu=[(505,985),(470,830),(515,700),(620,665),(720,740),(735,900)],f=62)
    D.piece('avant 3',R,(605,945),'avant 1',29,poly=[(545,950),(670,950),(640,1050),(610,1120),(450,1120),(450,1080),(530,1030)],disques=[(605,948,60)])
    D.piece('arriere 1',R,(1190,730),'corps',30,poly=[(1050,960),(1060,820),(1110,700),(1210,640),(1310,700),(1345,830),(1345,930),(1320,1010),(1200,1000)],disques=[(1270,920,80)],fondu=[(1020,960),(1028,800),(1080,665),(1210,600),(1345,670),(1385,830)],f=66)
    D.piece('arriere 3',R,(1290,960),'arriere 1',29,poly=[(1220,960),(1350,930),(1370,1040),(1310,1115),(1010,1140),(1005,1105),(1090,1050),(1220,1030)],disques=[(1290,965,64)])
    loins(D,(1,3),(1,3),(-150,-12),(-190,-12))
    D.piece('corps',R,(850,720),'racine',20,poly=[(440,470),(1300,400),(1600,660),(1500,850),(1370,910),(1290,930),(1180,935),(1100,930),(1040,935),(800,922),(700,925),(620,935),(540,935),(440,925),(390,880),(300,800),(262,730),(300,690),(380,640)],disques=[(420,620,140)])
    f='Asset marionette animaux lapin.png'; im,l,s=pieces(S+f); hs=sorted([k for k in range(1,len(s)) if s[k][4]>50000 and s[k][0]/4426<0.15 and s[k][1]<1500],key=lambda k:s[k][0]); print('têtes lapin',[tuple(s[k]) for k in hs])
    ct=[(470,440),(465,560),(410,680),(300,745)]
    D.piece('tete cri',R,(430,580),'corps',27,poly=[(20,20),(470,20),(470,400),(460,560),(400,680),(290,740),(20,760)],fondu=ct,f=72)
    pc=piece_planche(f,hs[0],(339,538),False); x,y=caler(R,pc,62,62,40); print(x,y); D.piece('tete calme',poser_sur(R.shape,pc,x,y),(430,580),'corps',26,fondu=ct,f=72)
    D.ecrire('Lapin',M+'lapin',1125,850,extra={'bete':{'assiette':0,'debout':{'avant':[0,0,0,0],'avant loin':[8,0,0,0],'arriere':[0,0,0,0],'arriere loin':[6,0,0,0]}}})
if __name__=='__main__':
  for n in (sys.argv[1:] or ['renard','ours','blaireau','lapin']): globals()[n]()
