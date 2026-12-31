# Pearl en quatre vues (profil du 2.5, face, dos, trois quarts assise) à partir des planches de Louenn -> marionnettes/chat-fantome/paquet 4 vues.js
import numpy as np,cv2,json,base64,re
D="/mnt/user-data/uploads/Vidéo Noël 2026/02 Assets prêts/Personnages et ennemis/Sous sol chad city/"; R='/home/claude/depot/marionnettes/chat-fantome/'
lire=lambda f:cv2.imdecode(np.fromfile(D+f,'u1'),cv2.IMREAD_UNCHANGED); F=lire('Asset marionette chat fantôme face assis.png'); B=lire('Asset marionette chat fantôme dos.png'); Q=lire('Asset marionette chat fantôme assis.png')
s=open(R+'paquet leger.js').read(); P=json.loads(s[s.index('={"rig"')+1:].rstrip().rstrip(';')); rig,IM=P['rig'],P['images']; print(list(IM)[:3],rig['vues'].keys())
def piece(src,box,marge=0,fondu=0,sans_tete=None):
    x0,x1,y0,y1=box; bw,bh=x1-x0,y1-y0; x0-=marge; y0-=marge; x1+=marge; y1+=marge; m=src[y0:y1,x0:x1].astype('f4').copy(); a=m[...,3]/255
    if not marge: # on retire les poussières détachées
        from scipy.ndimage import label
        L,n=label(a>.3); k=np.bincount(L.ravel()); k[0]=0; g=cv2.GaussianBlur((L==k.argmax()).astype('f4'),(0,0),9)>.02; a=a*g
    if marge:   # lueur des yeux : elle s'éteint en rond avant le bord
        Y_,X_=np.mgrid[0:m.shape[0],0:m.shape[1]].astype('f4'); r=np.hypot((X_-m.shape[1]/2)/(bw/2+marge),(Y_-m.shape[0]/2)/(bh/2+marge)); d=np.clip((1-r)/.42,0,1); d=d*d*(3-2*d); a=np.where(a>.45,a,a*d*.8)
    if fondu: a=a*np.clip((np.arange(m.shape[0])-fondu*.25*m.shape[0])/(fondu*m.shape[0]),0,1)[:,None]
    if sans_tete: # le corps du modèle assemblé, tête effacée : la tête est une pièce à part
        cx,cy,rx,ry=sans_tete; Y_,X_=np.mgrid[y0:y1,x0:x1].astype('f4'); r=np.hypot((X_-cx)/rx,(Y_-cy)/ry); a=a*np.clip((r-1)/.10,0,1); a=a*np.where((Y_<cy)&(np.abs(X_-cx)<rx*1.5),0,1)
    m=np.dstack([m[...,:3]*a[...,None],a*255]); h,w=m.shape[:2]; m=cv2.resize(m,(w//2,h//2),interpolation=cv2.INTER_AREA); q=m[...,3:]/255; m[...,:3]=np.where(q>.003,m[...,:3]/np.maximum(q,.003),0); return np.clip(m,0,255).astype('u1')
def vue(nom,sol,centre,L,regard=None):
    V={'sol':sol,'centre':centre,'parties':[]}; 
    if regard: V['regard']=regard
    for id_,src,box,marge,x,y,k,piv,par,z,*o in L:
        im=piece(src,box,marge,*o); h,w=im.shape[:2]; u=2.0; W,H=w/u*k,h/u*k; e=f'pieces/{nom}/{id_}.webp'; ok,b=cv2.imencode('.webp',im,[cv2.IMWRITE_WEBP_QUALITY,88]); IM[e]='data:image/webp;base64,'+base64.b64encode(b.tobytes()).decode(); V['parties'].append(dict(id=id_,image=e,x=round(x-marge/4*k,1),y=round(y-marge/4*k,1),w=round(W,1),h=round(H,1),pivot=piv,parent=par,z=z))
    rig['vues'][nom]=V
# face : x, y = place dans le modèle (unités = 1/4 de pixel de la planche)
G=0; k=1.37
vue('face',690,832,[
 ('queue',F,(1352,2048,1364,2040),0,884,270,k,[905,440],'corps',4),
 ('patte arriere G',F,(1272,1572,2284,2736),0,682,500,k*.95,[752,545],'corps',6,.10),
 ('patte arriere D',F,(1628,1904,2264,2760),0,886,496,k*.92,[918,545],'corps',6.2,.10),
 ('corps',F,(348,1204,1308,2108),0,685,276,k,[832,560],'racine',10),
 ('patte avant G',F,(512,712,2280,2764),0,743,520,k*.97,[778,545],'corps',12,.13),
 ('patte avant D',F,(848,1044,2280,2768),0,852,520,k*.97,[884,545],'corps',12.1,.13),
 ('tete',F,(544,1036,616,1156),64,749,148,1.38,[832,318],'corps',20)])
rig['vues']['face']['parties'][-1]['w']; 
# la gueule ouverte : même place que la tête, montrée quand elle miaule
vue2=[('miaou',F,(1168,1668,620,1156),64,748,149,1.38,[832,318],'corps',21)]; P0=rig['vues']['face']['parties']; vue('tmp',690,832,vue2); q=rig['vues'].pop('tmp')['parties'][0]; IM['pieces/face/miaou.webp']=IM.pop('pieces/tmp/miaou.webp'); q['image']='pieces/face/miaou.webp'; P0.append(q)
Y=788-788; k=1.0
vue('dos',560,770,[
 ('tete',B,(1244,1688,196,644),0,722,112,.90,[771,205],'corps',5),
 ('patte avant G',B,(928,1136,1860,2372),0,714,428,.92,[738,445],'corps',4),
 ('patte avant D',B,(1196,1404,1892,2372),0,780,432,.92,[803,445],'corps',4.1),
 ('patte arriere G',B,(1668,1964,1792,2380),0,688,410,1.0,[728,430],'corps',8),
 ('patte arriere D',B,(2056,2340,1792,2384),0,782,410,1.0,[814,430],'corps',8.1),
 ('corps',B,(1156,1772,776,1784),0,693,192,1.0,[771,430],'racine',10),
 ('queue',B,(1872,2288,832,1548),0,742,256,1.0,[760,425],'corps',14)])
vue('3-4',459,745,[('corps',Q,(2592,3696,604,1828),0,648,151,1.0,[752,440],'racine',10)],'gauche')
rig['nom']='Pearl'; rig['mains']={'echelle':1,'images':{}}
# toutes les vues à la même taille : le profil mesure 500, on ramène les autres
def taille(v,f):
    V=rig['vues'][v]; cx,so=V['centre'],V['sol']
    for p in V['parties']: p['x']=round((p['x']-cx)*f+cx,1); p['y']=round((p['y']-so)*f+so,1); p['w']=round(p['w']*f,1); p['h']=round(p['h']*f,1); p['pivot']=[round((p['pivot'][0]-cx)*f+cx,1),round((p['pivot'][1]-so)*f+so,1)]
taille('dos',1.08); taille('3-4',1.80); taille('face',.98)
open(R+'paquet 4 vues.js','w').write('/* Marionnette « Pearl » : le chat fantôme en quatre vues. Pièces de Louenn, montées par outils/niveau 4.4/pearl.py */\n(window.MARIONNETTES=window.MARIONNETTES||{})["Pearl"]='+json.dumps({'rig':rig,'images':IM},ensure_ascii=False)+';\n')
import os; print(os.path.getsize(R+'paquet 4 vues.js')//1024,'Ko')
# contrôle : montage à plat
def dec(u): return cv2.imdecode(np.frombuffer(base64.b64decode(u.split(',')[1]),'u1'),cv2.IMREAD_UNCHANGED)
T=np.full((640,2600,3),(60,50,50),'f4')
for i,v in enumerate(('profil','face','dos','3-4')):
    V=rig['vues'][v]
    for p in sorted(V['parties'],key=lambda p:p['z']):
        if p['id']=='miaou': continue
        m=dec(IM[p['image']]).astype('f4'); w,h=int(p['w']),int(p['h']); m=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA); X,Y=int(p['x']-V['centre']+350+i*620),int(p['y']-V['sol']+620); 
        x0,y0=max(0,X),max(0,Y); x1,y1=min(2600,X+w),min(640,Y+h); a=m[y0-Y:y1-Y,x0-X:x1-X,3:]/255; T[y0:y1,x0:x1]=T[y0:y1,x0:x1]*(1-a)+m[y0-Y:y1-Y,x0-X:x1-X,:3]*a
cv2.imwrite('/tmp/pearl.jpg',T)
