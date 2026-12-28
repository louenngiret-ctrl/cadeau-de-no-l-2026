# Marionnette de la projection de Romanus : découpe des feuilles de Louenn en pièces articulées
import cv2,numpy as np,json,os
from PIL import Image
im=cv2.imread('deesse/demi.png',cv2.IMREAD_UNCHANGED).astype(np.float32); H,W=im.shape[:2]
al=im[...,3:4]/255.; im[...,:3]*=al                      # prémultiplié pendant tout le travail
OUT='/home/claude/depot/marionnettes/romanus projection/pieces'; os.makedirs(OUT,exist_ok=True)
m=(al[...,0]>.05).astype(np.uint8); n,lab,st,_=cv2.connectedComponentsWithStats(m,8)
def comp(x,y):                                            # masque de la pièce qui contient (x,y)
    l=lab[y,x]; assert l>0,(x,y); return cv2.dilate((lab==l).astype(np.uint8),np.ones((5,5),np.uint8)).astype(np.float32)[...,None]
def coupe(mask,x0,y0,x1,y1): return (im*mask)[y0:y1,x0:x1].copy()
def poly(pts,flou=1.2):
    a=np.zeros((H,W),np.uint8); cv2.fillPoly(a,[np.array(pts,np.int32)],255,cv2.LINE_AA); return (cv2.GaussianBlur(a,(0,0),flou)/255.).astype(np.float32)[...,None]
P={}
def garde(nom,img,ox,oy,k,vue,piv,parent,z,**o):          # ox,oy : place du coin dans le repère assemblé ; piv dans ce repère
    if k!=1: img=cv2.resize(img,None,fx=k,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC)
    a=np.clip(img[...,3],0,255); ys,xs=np.where(a>3); x0,x1,y0,y1=max(xs.min()-2,0),xs.max()+3,max(ys.min()-2,0),ys.max()+3; img=img[y0:y1,x0:x1]; a=np.clip(img[...,3:4],0,255)
    rgb=np.where(a>0,img[...,:3]/np.maximum(a/255.,1e-3),0); r=np.concatenate([np.clip(rgb[...,::-1],0,255),a],-1).astype(np.uint8); f=f'{vue} {nom}.webp'; Image.fromarray(r,'RGBA').save(f'{OUT}/{f}',quality=90,method=5)
    P.setdefault(vue,[]).append(dict(id=nom,image=f,x=round(float(ox+x0),1),y=round(float(oy+y0),1),w=r.shape[1],h=r.shape[0],pivot=[round(float(v),1) for v in piv],parent=parent,z=z,**o))
K=.96
# ------------------------------------------------------------------ FACE (repère : la figure assemblée, milieu x = 2377)
CX=2377.; Mrobe=comp(848,700); r=coupe(Mrobe,680,370,1020,1010); rk=cv2.resize(r,None,fx=K,fy=K,interpolation=cv2.INTER_AREA); rx=CX-(848-680)*K; ry=590-(590-370)*K
# jupe : le haut vient de la robe courte, le bas (voile long et jambes en transparence) de la figure assemblée, moitié droite retournée pour effacer le sceptre
y0,y1=int(ry+(598-370)*K),1222; hj=y1-y0; J=np.zeros((hj,420,4),np.float32); cxj=210
hautJ=rk[int(y0-ry):]; hx=int(round(cxj-(848-680)*K)); J1=np.zeros_like(J); J1[:hautJ.shape[0],hx:hx+hautJ.shape[1]]=hautJ
F=im*comp(2377,900); J2=np.zeros_like(J); d=F[y0:y1,int(CX):int(CX)+210]; J2[:,cxj:cxj+d.shape[1]]=d; J2[:,cxj-d.shape[1]:cxj]=d[:,::-1]
yy=np.arange(hj)[:,None,None]+y0; w=np.clip((yy-806)/80.,0,1); w=w*w*(3-2*w); dx=np.abs(np.arange(420)-cxj)[None,:,None]; J1*=1-np.clip((dx-101-np.clip((yy-800)*.05,0,9))/9.,0,1)*np.clip((yy-725)/50.,0,1)
# les pieds sont à part : on les retire sous l'ourlet
bas=J2.copy(); hem=np.zeros((hj,420,1),np.float32); 
for x in range(420):
    c=np.where(J2[:,x,3]>8)[0]; hem[:,x]=1
J=J1*(1-w)+J2*w; J[1213-y0:]*=np.clip(1-(yy[1213-y0:]-1213)/6.,0,1)
tab=np.exp(-((np.arange(420)-cxj)/46.)**4)[None,:,None]; q=np.clip((yy-880)/34.,0,1); ww=np.clip(w*(1-tab)+tab*q,0,1); J=J1*(1-ww)+J2*ww; J[1213-y0:]*=np.clip(1-(yy[1213-y0:]-1213)/6.,0,1)
garde('jupe',J,CX-cxj,y0,1,'face',(CX,592),'buste',20,souple=1)
# buste, encolure ouverte pour laisser passer le cou
B=rk.copy(); yb=np.arange(B.shape[0])[:,None,None]+ry; xb=np.arange(B.shape[1])[None,:,None]+rx; e=((xb-CX)/(57*K))**2+((yb-(590-(590-389)*K))/(36*K))**2; B*=np.clip((e-1)*9+.5,0,1); B*=np.clip((618-yb)/5.,0,1)
garde('buste',B,rx,ry,1,'face',(CX,600),'racine',30)
# tête, cou rallongé qui descend dans l'encolure ; tresse à part
T=coupe(comp(278,250),180,115,380,560); Ty=np.arange(T.shape[0])[:,None]+115; Tx=np.arange(T.shape[1])[None,:]+180
tr=((Tx>311+np.clip((330-Ty)*.35,0,40))&(Ty>296)).astype(np.float32); tr=cv2.GaussianBlur(tr,(0,0),1.4)[...,None]; te=T*(1-tr); 
KT=.94; tx,ty=CX-3-(278-180)*KT,402-(370-115)*KT; garde('tete',te,tx,ty,KT,'face',(CX-3,392),'buste',24); garde('tresse',T*tr,tx,ty,KT,'face',(tx+(332-180)*KT,ty+(300-115)*KT),'tete',46,souple=1)
# bras : épaule, manche qui pend, main
def bras(g,cx,cy,box,ep,po,Ep,z,rot0):
    a=coupe(comp(cx,cy),*box); k=K; ox=Ep[0]-(ep[0]-box[0])*k; oy=Ep[1]-(ep[1]-box[1])*k; garde('bras '+g,a,ox,oy,k,'face',Ep,'buste',z,rot0=rot0,souple=2); return ox+(po[0]-box[0])*k,oy+(po[1]-box[1])*k
pD=bras('D',650,560,(540,400,730,820),(690,440),(572,626),(2303,452),36,-9); a=coupe(comp(497,372)*1.,405,275,595,1280); garde('main D',a,pD[0]-(552-405)*K,pD[1]-(640-275)*K,K,'face',pD,'bras D',40,rot0=9)
pG=bras('G',1050,560,(970,400,1150,820),(1008,440),(1124,609),(2451,452),36,9); a=coupe(comp(1190,570),1130,520,1250,660); garde('main G',a,pG[0]-(1147-1130)*K,pG[1]-(624-520)*K,K,'face',pG,'bras G',40,rot0=-9)
z3=lambda x,y:(2100+x,140+y)
col=poly([z3(*p) for p in [(244,236),(252,250),(300,251),(318,268),(352,272),(384,292),(397,330),(404,366),(412,392),(396,384),(372,368),(350,352),(344,392),(262,408),(206,392),(200,352),(176,372),(150,384),(134,392),(146,350),(158,310),(176,284),(206,266),(236,252)]],2.0)
tb=poly([z3(*p) for p in [(312,288),(344,284),(350,310),(346,408),(296,408),(306,330),(300,270)]],3.0)
garde('col',(im*comp(2377,900)*col*(1-tb))[360:580,2220:2530],2220,360,1,'face',(CX,560),'buste',38)
for g,cx,X in (('D',810,2343),('G',897,2411)):
    q=coupe(comp(cx,1200),cx-60,1180,cx+60,1385); t=np.clip((np.arange(q.shape[0])-34)/26.,0,1)[:,None,None]; oy=1325-(1370-1180)*K; garde('pied '+g,q*t,X-60*K,oy,K,'face',(X,oy+60*K),'buste',14)
# ------------------------------------------------------------------ PROFIL (repère : la figure assemblée de profil)
z2=lambda x,y:(1340+x/1.3,100+y/1.3)
C=comp(1500,700); trp=poly([z2(*p) for p in [(128,318),(168,348),(152,372),(140,396),(124,430),(116,470),(120,520),(124,566),(112,606),(86,606),(82,470),(92,380)]],1.0); tep=poly([z2(*p) for p in [(60,0),(360,0),(360,352),(196,352),(168,346),(140,352),(90,400),(60,300)]],.8)*(1-trp)
bx=(1340,100,1620,1010); ox,oy=2984-(1544-1340)*K,163-(122-100)*K+0; sh=(1486,385)
body=(im*C*(1-np.clip(tep+trp,0,1)))[bx[1]:bx[3],bx[0]:bx[2]]; bk=cv2.resize(body,None,fx=K,fy=K,interpolation=cv2.INTER_AREA)
fy=oy; ref=(2925,408); fx=ref[0]-(sh[0]-1340)*K; fyb=404-(379-100)*K
G=im*comp(2950,900); Y0,Y1=int(fyb),1216; X0=2770; J=np.zeros((Y1-Y0,300,4),np.float32); J[:bk.shape[0],int(fx)-X0:int(fx)-X0+bk.shape[1]]=bk[:Y1-Y0]; J2=G[Y0:Y1,X0:X0+300].copy(); J2[:,3046-X0:]=0; yy=np.arange(Y1-Y0)[:,None,None]+Y0; w=np.clip((yy-812)/64.,0,1); w=w*w*(3-2*w); sil=cv2.GaussianBlur((J2[...,3]>40).astype(np.float32),(0,0),1.5)[...,None]; q=np.clip((yy-700)/60.,0,1); J*=1-q*(1-sil); J=J*(1-w)+J2*w; J*=np.clip((1214-yy)/6.,0,1)
hb=np.clip((640-yy)/8.,0,1); garde('buste',J*hb,X0,Y0,1,'profil',(2950,610),'racine',30); garde('jupe',J*np.clip((yy-622)/8.,0,1),X0,Y0,1,'profil',(2950,612),'buste',20,souple=1)
tq=(im*C*tep)[100:390,1340:1620]; 
KT=.95; tx,ty=2984-(1544-1340)*KT,163-(122-100)*KT; garde('tete',tq,tx,ty,KT,'profil',(tx+(1520-1340)*KT,ty+(352-100)*KT),'buste',34); garde('tresse',(im*C*trp)[100:600,1340:1500],tx,ty,KT,'profil',(tx+(1452-1340)*KT,ty+(360-100)*KT),'tete',36,souple=1)
pc=poly([(2100+x,140+y) for x,y in [(868,188),(912,196),(912,226),(906,256),(900,296),(884,318),(850,300),(826,276),(842,254),(862,238),(868,214)]],3.); garde('col',(im*comp(2950,900)*pc)[310:480,2900:3060],2900,310,1,'profil',(2960,480),'buste',35)
po=(fx+(1602-1340)*K,fyb+(630-100)*K); a=coupe(comp(1690,640),1610,275,1730,1280); garde('main D',a,po[0]-(1628-1610)*K-8,po[1]-(655-275)*K+2,K,'profil',po,'buste',44)
fo=(po[0]-6,572); a=coupe(comp(1760,528),1705,500,1815,560); a=cv2.resize(a,None,fx=1.75,fy=1,interpolation=cv2.INTER_CUBIC); garde('avant bras G',a,fo[0]-(1716-1705)*K-34-66,fo[1]-(528-500)*K,K,'profil',(fo[0]-60,fo[1]),'buste',12); a=coupe(comp(1890,500),1820,440,1940,560); garde('main G',a,fo[0]-34+(1804-1716)*K-(1832-1820)*K-4,fo[1]+1-(530-440)*K,K,'profil',(fo[0]-34+88*K,fo[1]),'avant bras G',13)
q=coupe(comp(1490,1150),1420,1020,1580,1365); t=np.clip((np.arange(q.shape[0])-(1196-1020))/26.,0,1)[:,None,None]; oyy=1326-(1352-1020)*K; oxx=2984-(1545-1420)*K; garde('pieds',q*t,oxx,oyy,K,'profil',(oxx+(1490-1420)*K,oyy+(1215-1020)*K),'buste',14)
json.dump({'nom':'Romanus projection','format':'marionnette v2 (pièces souples)','vues':{'face':{'centre':CX,'sol':1330,'haut':160,'parties':P['face']},'profil':{'centre':2950,'sol':1330,'haut':160,'regard':'droite','parties':P['profil']}}},open(OUT+'/../rig.json','w'),ensure_ascii=False,indent=1)
# contrôle : assemblage au repos à côté de la figure de Louenn
def monte(vue,x0,x1,y0=140,y1=1360,sans=()):
    R=np.zeros((y1-y0,x1-x0,4),np.float32); D={p['id']:p for p in P[vue]}
    def mat(p):
        a=np.deg2rad(p.get('rot0',0)); c,s=np.cos(a),np.sin(a); px,py=p['pivot']; M=np.array([[c,-s,px-c*px+s*py],[s,c,py-s*px-c*py],[0,0,1]]); return (mat(D[p['parent']]) if p['parent'] in D else np.eye(3))@M
    for p in sorted(P[vue],key=lambda p:p['z']):
        i=np.array(Image.open(f"{OUT}/{p['image']}")).astype(np.float32)[...,[2,1,0,3]]; i[...,:3]*=i[...,3:]/255.; M=mat(p)@np.array([[1,0,p['x']],[0,1,p['y']],[0,0,1.]]); M[0,2]-=x0; M[1,2]-=y0; q=cv2.warpAffine(i,M[:2],(x1-x0,y1-y0),flags=cv2.INTER_LINEAR); R=q+R*(1-q[...,3:]/255.)
    return R
def fond(R): return (R[...,:3]+np.array([70,40,20])*(1-R[...,3:]/255.)).clip(0,255).astype(np.uint8)
cv2.imwrite('deesse/controle.jpg',np.concatenate([fond(monte('face',2080,2620)),fond(im[140:1360,2080:2620]),fond(monte('profil',2760,3190)),fond(im[140:1360,2760:3190])],1))
print({v:[p['id'] for p in P[v]] for v in P}, sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT))//1024,'Ko')
