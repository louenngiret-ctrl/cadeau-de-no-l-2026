import cv2, numpy as np, sys; from articuler import *
R=lambda n:cv2.imread(n,cv2.IMREAD_UNCHANGED)
v=lambda x,y:(500+x/0.72,500+y/0.72)
corps,av,ar=R('cerf corps.png'),R('cerf av.png'),R('cerf ar.png'); queue,bois,boisl=R('cerf queue.png'),R('cerf bois.png'),R('cerf bois loin.png')
tout=corps.copy()
for q in (av,ar): m=q[...,3]>0; tout[m]=q[m]
# le corps était un peu long (les traits de découpe l'avaient étiré) : le flanc est resserré en douceur, l'arrière avance de RAC
RAC=118.0
def resserrer(im,RAC=RAC):
    H,W=im.shape[:2]; xs=np.arange(W,dtype=np.float32); vx=(xs-500)*0.72   # sortie -> entrée
    a,b=860.0,1420.0; n=b-a-RAC; u=np.clip((vx-a)/n,0,1); src=np.where(vx<a,vx,np.where(vx<a+n,a+(b-a)*(u+0.0*np.sin(2*np.pi*u)),vx+RAC)); mx=np.tile((500+src/0.72)[None],(H,1)).astype(np.float32); my=np.tile(np.arange(H,dtype=np.float32)[:,None],(1,W))
    pm=im.astype(np.float32); al=pm[...,3:]/255; r=cv2.remap(np.dstack([pm[...,:3]*al,al]),mx,my,cv2.INTER_AREA if False else cv2.INTER_LINEAR); A=r[...,3:]; return np.dstack([np.where(A>1e-3,r[...,:3]/np.maximum(A,1e-3),0),A*255]).clip(0,255).astype(np.uint8)
tout0,queue0=tout,queue; tout=resserrer(tout0)
a_=lambda L:[(x-RAC,y) for x,y in L]
def fabriquer(nom,dossier,biche=False,faon=False):
    sup=110.0 if faon else 0.0   # le faon a le corps plus court et la tête plus grosse
    vf=lambda x,y:v(x-sup*min(1,max(0,(x-860)/280)),y)
    D=Decoupe(vf,0.42); C=resserrer(tout0,RAC+sup) if faon else tout.copy(); queue=np.roll(queue0,-int((RAC+sup)/0.72),1)
    if faon or biche:
        lab=cv2.cvtColor(C[...,:3],cv2.COLOR_BGR2HSV).astype(np.float32); lab[...,2]=np.clip(lab[...,2]*(1.16 if faon else 1.08),0,255); lab[...,1]*=(1.05 if faon else 0.92); C[...,:3]=cv2.cvtColor(lab.astype(np.uint8),cv2.COLOR_HSV2BGR)
    if faon:   # taches blanches du faon, en rangées le long du dos et des flancs
        rng=np.random.default_rng(7); t=np.zeros(C.shape[:2],np.float32)
        for r,(y0,dy) in enumerate([(345,6),(380,10),(420,14),(465,16),(510,16)]):
            x=640+r*17
            while x<1330:
                cx,cy=v(x+rng.normal(0,8),y0+dy*np.sin(x/140)+rng.normal(0,7)); cv2.ellipse(t,(int(cx),int(cy)),(int(rng.uniform(13,20)),int(rng.uniform(9,14))),rng.uniform(-30,10),0,360,rng.uniform(.6,.95),-1,cv2.LINE_AA); x+=rng.uniform(44,66)
        t=cv2.GaussianBlur(t,(0,0),4)[...,None]*0.75; gris=cv2.cvtColor(C[...,:3],cv2.COLOR_BGR2GRAY).astype(np.float32)[...,None]; C[...,:3]=np.clip(C[...,:3]*(1-t)+t*(np.array([205,226,238])*(0.62+0.38*gris/ max(1,gris[C[...,3]>0].mean()))),0,255).astype(np.uint8)
    # pattes avant (4 segments)
    D.piece('avant 1',C,(735,575),'corps',30,poly=[(672,655),(655,575),(685,505),(745,482),(803,515),(812,600),(806,700),(797,720),(735,725),(715,712),(690,695)],disques=[(768,690,30)],fondu=[(690,712),(655,650),(640,575),(675,495),(745,468),(815,505),(826,600),(818,668)],f=46)
    D.piece('avant 2',C,(768,690),'avant 1',29,poly=[(722,690),(800,690),(796,760),(800,876),(735,884),(738,790)],disques=[(768,690,29),(767,872,25)])
    D.piece('avant 3',C,(767,872),'avant 2',28,poly=[(730,872),(800,872),(800,1066),(752,1066)],disques=[(767,872,24),(781,1066,17)])
    D.piece('avant 4',C,(781,1066),'avant 3',27,poly=[(700,1066),(815,1066),(815,1180),(700,1180)],disques=[(781,1066,16)])
    # pattes arrière (4 segments : cuisse, jambe, canon, sabot)
    D.piece('arriere 1',C,(1457,555),'corps',30,poly=[(1360,672),(1352,600),(1377,530),(1432,488),(1497,485),(1532,520),(1524,600),(1520,650),(1486,712),(1440,722),(1372,684)],disques=[(1450,652,62)],fondu=[(1418,752),(1372,712),(1344,680),(1334,600),(1362,520),(1427,470),(1502,466),(1550,510)],f=50)
    D.piece('arriere 2',C,(1454,665),'arriere 1',29,poly=[(1402,690),(1542,650),(1572,715),(1664,800),(1661,840),(1617,860),(1572,815),(1472,728)],disques=[(1470,672,55),(1632,832,29)])
    D.piece('arriere 3',C,(1632,830),'arriere 2',28,poly=[(1594,815),(1664,800),(1670,880),(1684,1058),(1644,1058),(1637,960)],disques=[(1632,832,28),(1665,1058,17)])
    D.piece('arriere 4',C,(1665,1058),'arriere 3',27,poly=[(1602,1058),(1702,1058),(1702,1180),(1602,1180)],disques=[(1665,1058,16)])
    ombre=(0.60,0.57,0.55)   # pattes du fond : dans l'ombre du ventre
    for i,(par,z) in enumerate([('corps',8),('avant 1 loin',7),('avant 2 loin',6),('avant 3 loin',5)],1): D.copie(f'avant {i} loin',f'avant {i}',par,z,ombre,(-34,-8))
    for i,(par,z) in enumerate([('corps',8),('arriere 1 loin',7),('arriere 2 loin',6),('arriere 3 loin',5)],1): D.copie(f'arriere {i} loin',f'arriere {i}',par,z,ombre,(-40,-8))
    # corps : ventre et croupe arrondis, moignon d'encolure en disque
    D.piece('corps',C,(1100,520),'racine',20,poly=[(545,300),(1582,300),(1582,570),(1534,600),(1482,652),(1422,668),(1352,650),(1237,628),(1172,650),(1000,664),(815,664),(760,690),(700,694),(640,690),(560,600),(545,560)],disques=[(552,448,132)])
    D.piece('queue',queue if not (biche or faon) else queue,(1570,378),'corps',18,depl=(-40,6))
    # encolure et tête
    D.piece('cou',C,(552,448),'corps',24,poly=[(300,170),(345,175),(420,250),(480,298),(545,308),(640,300),(660,420),(620,540),(560,600),(490,566),(390,516),(310,442),(285,380),(230,350),(240,260)],disques=[(318,268,70)],fondu=[(650,295),(668,420),(630,545),(575,615)],f=88)
    kt=1.0
    D.piece('tete',C,(330,262),'cou',26,poly=[(20,190),(140,140),(200,120),(290,122),(330,60),(415,60),(410,140),(368,196),(372,230),(350,300),(298,372),(232,352),(212,328),(20,335)],fondu=[(385,200),(388,235),(362,310),(300,388)],f=36,agr=1.2 if faon else 1.0)
    if not (biche or faon):
        D.piece('bois',bois,(243,101),'tete',27,depl=(12,50)); D.piece('bois loin',boisl,(235+303,142+36),'tete',22,depl=(-292,-30))
    D.ecrire(nom,dossier,1166,1070)
M='/home/claude/depot/marionnettes/'
fabriquer('Cerf',M+'cerf'); fabriquer('Biche',M+'biche',biche=True); import os; os.makedirs(M+'faon',exist_ok=True); fabriquer('Faon',M+'faon',faon=True)
