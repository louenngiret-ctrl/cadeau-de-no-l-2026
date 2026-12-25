"""Marionnette d'Arwenou (niveau 3.5) : planches de Louenn → vues face, 3-4, profil, dos, têtes d'expression, poses entières.
Repère d'une vue : haut de la capuche à y = 60, semelles à y = 2310 ; la cape est d'un seul tenant (« tissu »), la manche plie au coude."""
import cv2,numpy as np,json,os,base64
D="/mnt/user-data/uploads/02 Assets prêts/L'arbre et la bibliothèque/Asset donné par louenn/Asset marionnette Déese Arwenou/"; ici=os.path.dirname(os.path.abspath(__file__)); S=os.path.join(ici,'..','..','marionnettes','arwenou'); LC,HC=1500,2420; CX,OY,SOL=750,60,2310
_p={}
def planche(f):
    if f not in _p: im=cv2.imread(D+f,-1); n,l,st,_=cv2.connectedComponentsWithStats((im[...,3]>60).astype(np.uint8),connectivity=8); _p[f]=(im,l,st)
    return _p[f]
def piece(f,i,m=8):
    im,l,st=planche(f); x,y,w,h,_=st[i]; x0,y0,x1,y1=max(0,x-m),max(0,y-m),min(im.shape[1],x+w+m),min(im.shape[0],y+h+m); c=im[y0:y1,x0:x1].copy(); k=cv2.dilate((l[y0:y1,x0:x1]==i).astype(np.uint8),np.ones((7,7),np.uint8)); c[...,3]=np.where(k>0,c[...,3],0); return c,x0,y0
def bords(c):   # liseré clair du détourage : on rogne d'un pixel et demi, puis la couleur franche passe sous le bord
    c=c.copy(); a=cv2.erode(c[...,3],np.ones((4,4),np.uint8)); c[...,3]=cv2.GaussianBlur(a,(0,0),.9); sol=(c[...,3]>225).astype(np.uint8); d,lab=cv2.distanceTransformWithLabels(1-sol,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.where(sol>0); t=np.zeros((lab.max()+1,3),np.uint8); t[lab[ys,xs]]=c[ys,xs,:3]; m=(sol==0)&(d<30); c[...,:3][m]=t[lab[m]]; return c
def poser(c,x0,y0,src,dst,kx,ky=None,rot=0,mir=False):   # src : point de la planche → dst : point de la vue
    ky=ky or kx; co,si=np.cos(rot),np.sin(rot); sx=-1 if mir else 1; M=np.array([[co*kx*sx,-si*ky],[si*kx*sx,co*ky]]); t=np.array(dst)-M@(np.array(src)-[x0,y0]); a=c.astype(np.float32); a[...,:3]*=a[...,3:]/255; o=cv2.warpAffine(a,np.column_stack([M,t]),(LC,HC),flags=cv2.INTER_AREA if max(kx,ky)<1 else cv2.INTER_CUBIC); return np.clip(o,0,255)
def poly(c,x0,y0,P,garder=True,flou=0):
    m=np.zeros(c.shape[:2],np.uint8); cv2.fillPoly(m,[np.array([(int(x-x0),int(y-y0)) for x,y in P],np.int32)],255,cv2.LINE_AA)
    if flou: m=cv2.GaussianBlur(m,(0,0),flou)
    if not garder: m=255-m
    o=c.copy(); o[...,3]=(o[...,3].astype(np.uint16)*m//255).astype(np.uint8); return o
def sur(b,h): return h+b*(1-h[...,3:]/255)
def droit(o): a=o[...,3:]; return np.dstack([np.where(a>1,o[...,:3]*255/np.maximum(a,1),0),a]).clip(0,255).astype(np.uint8)
def peau(c):   # la main (couleur chair) séparée de la manche (bleue)
    b,g,r=[c[...,i].astype(np.int32) for i in range(3)]; m=((r>b+12)&(r>70)&(c[...,3]>30)).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); n,l,st,_=cv2.connectedComponentsWithStats(m); k=1+np.argmax(st[1:,4]); m=(l==k).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((25,25),np.uint8)); return m
class Paquet:
    def __init__(s): s.v={}; s.i={}
    def im(s,n,a,q=90): ok,b=cv2.imencode('.webp',a,[cv2.IMWRITE_WEBP_QUALITY,q]); s.i[n]=b.tobytes(); p=os.path.join(S,n); os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'wb').write(b.tobytes())
P=Paquet()
def part(L,v,id,o,piv,par,z,ech=.62,plus=None,nom=None,boite=None):
    a=o[...,3]; ys,xs=np.where(a>3); x0,x1,y0,y1=boite or (max(0,xs.min()-5),min(LC,xs.max()+6),max(0,ys.min()-5),min(HC,ys.max()+6)); c=droit(o[y0:y1,x0:x1]); c=cv2.resize(c,(max(2,round((x1-x0)*ech)),max(2,round((y1-y0)*ech))),interpolation=cv2.INTER_AREA); n=f'pieces/{v}/{nom or id}.webp'; P.im(n,c); q=dict(id=id,image=n,x=float(x0),y=float(y0),w=float(x1-x0),h=float(y1-y0),pivot=[float(piv[0]),float(piv[1])],parent=par,z=z); q.update(plus or {}); L.append(q); return (x0,x1,y0,y1)
vide=np.zeros((HC,LC,4),np.float32); vide[1200:1206,747:753,3]=4
def bras(L,v,co,f,i,ep,k,haut,doigts,x_ep,z,mir=False,sombre=1.0,rot=0):
    """manche entière, pliée au coude par le moteur ; main à part ; ep : épaule (planche), doigts : bout des doigts (planche)"""
    c,x0,y0=piece(f,i); c=bords(c); m=peau(c); ma=c.copy(); ma[...,3]=(ma[...,3]*cv2.GaussianBlur(cv2.dilate(m,np.ones((5,5),np.uint8)).astype(np.float32),(0,0),1.2)).astype(np.uint8); mn=c.copy(); mn[...,3]=np.where(cv2.erode(m,np.ones((5,5),np.uint8))>0,0,mn[...,3])
    if sombre!=1: mn=mn.copy(); mn[...,:3]=(mn[...,:3]*sombre).astype(np.uint8)
    A=(x_ep,haut); o=poser(mn,x0,y0,ep,A,k,mir=mir,rot=rot); h=poser(ma,x0,y0,ep,A,k,mir=mir,rot=rot); ys,xs=np.where(h[...,3]>60); hy0,hy1=ys.min(),ys.max(); hx=float(xs[ys<hy0+(hy1-hy0)*.35].mean()); poi=(hx,hy0+14.); cou=(x_ep+(hx-x_ep)*.5,haut+(poi[1]-haut)*.52)
    part(L,v,'bras haut '+co,o,A,'torse',z); part(L,v,'avant bras '+co,vide,cou,'bras haut '+co,z-2); b=part(L,v,'main '+co,h,poi,'avant bras '+co,z+2,ech=.8)
    # poing : les doigts repliés sur le manche du sceptre
    c2=droit(h[b[2]:b[3],b[0]:b[1]]); H=c2.shape[0]; yk=int(H*.46); bas=cv2.resize(c2[yk:],(c2.shape[1],max(2,int((H-yk)*.46))),interpolation=cv2.INTER_AREA); pg=np.vstack([c2[:yk],bas]); n=f'pieces/{v}/poing {co}.webp'; P.im(n,cv2.resize(pg,None,fx=.8,fy=.8,interpolation=cv2.INTER_AREA)); L.append(dict(id='poing' if co in ('G',) and v in ('face','3-4') or (co=='D' and v in('dos','profil')) else 'poing2 '+co,image=n,x=float(b[0]),y=float(b[2]),w=float(b[1]-b[0]),h=float(pg.shape[0]),pivot=[float(poi[0]),float(poi[1])],parent='main '+co,z=z+2.4))
def jambe(L,v,co,c,x0,y0,haut,bas,k,x_h,z,coupe=None,ky=None,mir=False,sombre=1.0,talon=.0):
    """haut, bas : points de la planche (hanche, semelle) ; coupée au genou et à la cheville"""
    if sombre!=1: c=c.copy(); c[...,:3]=(c[...,:3]*sombre).astype(np.uint8)
    o=poser(c,x0,y0,bas,(x_h+talon,SOL),k,ky or k,mir=mir); ys,xs=np.where(o[...,3]>60); hanche=1240.; genou=1730.; chev=2205.; ax=lambda y:float(np.median(xs[np.abs(ys-y)<8])) if (np.abs(ys-y)<8).any() else x_h
    if ys.min()>hanche-40:   # planche trop courte : on prolonge la cuisse avec son propre tissu
        t=o[int(ys.min())+14:int(ys.min())+154].copy(); y=int(ys.min())+14; n=0
        while y>hanche-60: e=min(140,y-int(hanche-60)); o[y-e:y]=(t if n%2 else t[::-1])[140-e:]; y-=e; n+=1
    kx,cxv=ax(genou),ax(chev-60); R=74
    def seg(a,b,fa,fb): q=o.copy(); yy=np.arange(HC)[:,None,None].astype(np.float32); w=np.clip((yy-a+fa)/max(1,fa),0,1)*np.clip((b+fb-yy)/max(1,fb),0,1); return q*w
    part(L,v,'cuisse '+co,seg(hanche-60,genou+50,1,30),(x_h,hanche),'bassin',z+2); part(L,v,'tibia '+co,seg(genou-40,chev+20,30,24),(kx,genou),'cuisse '+co,z+1); part(L,v,'pied '+co,seg(chev-70,HC,26,1),(cxv,chev),'tibia '+co,z)
# ------------------------------------------------------------------------------------------ FACE
E='visage expression et visage sans mèche yeux découvert.png'; FA='Asset marionnete vue de face.png'; L=[]
part(L,'face','bassin',vide,(CX,1230),'racine',30)
c,x0,y0=piece(FA,1); part(L,'face','torse',poser(bords(c),x0,y0,(1779,346),(CX,OY+580),.86,.852),(CX,1130),'bassin',40,ech=.70,plus=dict(tissu=1150))
bb=(CX-330,CX+330,40,1130)
def tete(i,n,k=.509): c,x0,y0=piece(E,i); _,_,st=planche(E); x,y,w,h,_2=st[i]; return poser(bords(c),x0,y0,(x+w/2,y),(CX,OY),k)
T={n:tete(i,n) for i,n in ((2,'ouverte'),(3,'entrouverte'),(4,'colere'),(1,'triste'),(5,'larmes'))}
_,_,st=planche(E); ordre=sorted((1,2,3,4,5),key=lambda i:st[i][0]); T={n:tete(i,n) for i,n in zip(ordre,('ouverte','entrouverte','colere','triste','larmes'))}
c,x0,y0=piece(FA,2); x,y,w,h,_=planche(FA)[2][2]; neutre=poser(bords(c),x0,y0,(x+w/2,y),(CX,OY),.885)
def fondre(base,dessus,cx,cy,rx,ry,flou): yy,xx=np.mgrid[0:HC,0:LC].astype(np.float32); m=np.clip(1.25-np.hypot((xx-cx)/rx,(yy-cy)/ry),0,1/4)*4; m=cv2.GaussianBlur(m,(0,0),flou)[...,None]; return dessus*m+base*(1-m)
c,x0,y0=piece(E,33); x,y,w,h,_=st[33]; dec=poser(bords(c),x0,y0,(x+w/2,y),(CX,OY),.449); Tt=neutre.copy(); T['neutre']=neutre; T['decouverte']=fondre(neutre,dec,CX,OY+262,122,190,9)
for n in ('neutre','ouverte','entrouverte','colere','triste','larmes','decouverte'):
    if n=='neutre': part(L,'face','tete',T[n],(CX,OY+470),'torse',46,ech=.95,boite=bb,nom='tete neutre')
    else: M=[]; part(M,'face','tete',T[n],(CX,OY+470),'torse',46,ech=.95,boite=bb,nom='tete '+n)
bras(L,'face','G',FA,4,(2360,372),.80,OY+640,None,CX-172,50); bras(L,'face','D',FA,3,(2735,370),.80,OY+640,None,CX+172,51)
for co,i,sx in (('G',5,-1),('D',6,1)): c,x0,y0=piece(FA,i); x,y,w,h,_=planche(FA)[2][i]; jambe(L,'face',co,bords(c),x0,y0,None,(x+w/2,y+h-2),.69,CX+sx*96,18 if sx<0 else 21)
P.v['face']=dict(sol=SOL,centre=CX,parties=sorted(L,key=lambda q:q['z']))
# ------------------------------------------------------------------------------------------ TROIS QUARTS (elle regarde vers la droite de l'image)
Q='Asset marionnete vue de 3-4.png'; L=[]; part(L,'3-4','bassin',vide,(CX,1230),'racine',30); c,x0,y0=piece(Q,1); part(L,'3-4','torse',poser(bords(c),x0,y0,(1800,567),(CX+34,OY+575),1.0,1.0),(CX,1130),'bassin',40,ech=.70,plus=dict(tissu=1150))
c,x0,y0=piece(Q,2); x,y,w,h,_=planche(Q)[2][2]; part(L,'3-4','tete',poser(bords(c),x0,y0,(x+300,y),(CX+22,OY),.745),(CX+20,OY+470),'torse',46,ech=.95)
bras(L,'3-4','G',Q,3,(2525,560),.655,OY+650,None,CX-150,50); bras(L,'3-4','D',Q,4,(2860,560),.655,OY+650,None,CX+165,12,sombre=.72)
c,x0,y0=piece(Q,5); c=bords(c); g=poly(c,x0,y0,[(3200,700),(3535,700),(3535,1500),(3560,1700),(3575,1830),(3620,1930),(3620,2100),(3200,2100)]); d=poly(c,x0,y0,[(3540,700),(3900,700),(3900,2100),(3625,2100),(3600,1900),(3545,1760),(3540,1500)]); jambe(L,'3-4','G',g,x0,y0,None,(3440,2046),.76,CX-78,20); jambe(L,'3-4','D',d,x0,y0,None,(3690,1994),.76,CX+88,16,sombre=.82)
P.v['3-4']=dict(sol=SOL,centre=CX,regard='droite',parties=sorted(L,key=lambda q:q['z']))
# ------------------------------------------------------------------------------------------ PROFIL (vers la droite de l'image)
R='Asset marionnete vue de Côté.png'; L=[]; part(L,'profil','bassin',vide,(CX,1230),'racine',30); c,x0,y0=piece(R,2); part(L,'profil','torse',poser(bords(c),x0,y0,(1700,2131),(CX-6,OY+2063),.84,.82),(CX,1130),'bassin',40,ech=.70,plus=dict(tissu=1150))
c,x0,y0=piece(R,1); x,y,w,h,_=planche(R)[2][1]; pro=poser(bords(c),x0,y0,(x+330,y),(CX-14,OY),.622); part(L,'profil','tete',pro,(CX+4,OY+470),'torse',46,ech=.95,boite=(CX-300,CX+300,40,1010),nom='tete neutre')
c,x0,y0=piece(E,34); x,y,w,h,_=st[34]; dp=poser(bords(c),x0,y0,(x+480,y),(CX-14,OY),.449); M=[]; part(M,'profil','tete',fondre(pro,dp,CX+128,OY+250,150,205,12),(CX+4,OY+470),'torse',46,ech=.95,boite=(CX-300,CX+300,40,1010),nom='tete decouverte')
bras(L,'profil','D',R,4,(2590,345),.55,OY+640,None,CX-6,52); bras(L,'profil','G',R,4,(2590,345),.55,OY+640,None,CX+20,8,sombre=.6)
c,x0,y0=piece(R,3); c=poly(bords(c),x0,y0,[(3150,1085),(3466,1085),(3430,1442),(3412,1658),(3412,1832),(3500,1888),(3600,1950),(3690,2045),(3690,2140),(3150,2140)],flou=0); jambe(L,'profil','D',c,x0,y0,None,(3290,2120),.74,CX-16,20,talon=6); jambe(L,'profil','G',c,x0,y0,None,(3290,2120),.74,CX+22,14,sombre=.62,talon=6)
P.v['profil']=dict(sol=SOL,centre=CX,regard='droite',parties=sorted(L,key=lambda q:q['z']))
# ------------------------------------------------------------------------------------------ DOS
B='Asset marionnete vue de dos.png'; L=[]; part(L,'dos','bassin',vide,(CX,1230),'racine',30); c,x0,y0=piece(B,2); part(L,'dos','torse',poser(bords(c),x0,y0,(1594,320),(CX,OY+470),.90,.888),(CX,1130),'bassin',40,ech=.70,plus=dict(tissu=1150))
c,x0,y0=piece(B,1); x,y,w,h,_=planche(B)[2][1]; part(L,'dos','tete',poser(bords(c),x0,y0,(x+w/2,y),(CX,OY),.90,.84),(CX,OY+440),'torse',46,ech=.9)
bras(L,'dos','G',B,4,(2520,400),.655,OY+640,None,CX-168,50); bras(L,'dos','D',B,5,(2690,400),.655,OY+640,None,CX+168,51)
c,x0,y0=piece(B,3); c=bords(c); g=poly(c,x0,y0,[(3240,1240),(3505,1240),(3505,2130),(3240,2130)]); d=poly(c,x0,y0,[(3515,1240),(3790,1240),(3790,2130),(3515,2130)]); jambe(L,'dos','G',g,x0,y0,None,(3395,2114),.74,CX-86,20); jambe(L,'dos','D',d,x0,y0,None,(3640,2114),.74,CX+86,21)
P.v['dos']=dict(sol=SOL,centre=CX,parties=sorted(L,key=lambda q:q['z']))
# ------------------------------------------------------------------------------------------ poses entières (images à plat dans la salle)
def pose(f,i,n,h): c,_,_2=piece(f,i); c=bords(c); k=h/c.shape[0]; P.im('poses/'+n+'.webp',cv2.resize(c,None,fx=k,fy=k,interpolation=cv2.INTER_AREA),88); print(n,c.shape[:2])
A='position allongé, et flottante.png'; C='Position allongé, assises, combat.png'
pose(C,5,'endormie canape',420); pose(C,1,'chute face',620); pose(C,8,'assise',760); pose(C,9,'garde',760); pose(C,10,'frappe',760)
pose(A,2,'accoudee',480); pose(A,4,'endormie',360); pose(A,8,'envol face',820); pose(A,10,'envol dos',820); pose(A,5,'flottante dos',1000); pose(A,6,'flottante face',1000)
rig={'nom':'Arwenou','format':'marionnette v2','vues':P.v,'mains':{'echelle':1,'images':{}}}
json.dump(rig,open(os.path.join(S,'rig.json'),'w'),ensure_ascii=False,indent=1)
tous={k:'data:image/webp;base64,'+base64.b64encode(b).decode() for k,b in P.i.items()}; im={k:v for k,v in tous.items() if not k.startswith('poses/')}; po={k[6:-5]:v for k,v in tous.items() if k.startswith('poses/')}
open(os.path.join(S,'paquet leger.js'),'w').write('/* Marionnette « Arwenou » : rig, pièces et poses (WebP). Dessins de Louenn, montage : outils/niveau 3.5/arwenou.py */\n(window.MARIONNETTES=window.MARIONNETTES||{})["Arwenou"]=%s;\nwindow.POSES_ARWENOU=%s;'%(json.dumps({'rig':rig,'images':im},ensure_ascii=False),json.dumps(po,ensure_ascii=False))); print(len(im),'images',round(os.path.getsize(os.path.join(S,'paquet leger.js'))/1e6,2),'Mo')
# aperçu à plat
o=np.zeros((HC,LC*4,3),np.float32)+110
for j,v in enumerate(('face','3-4','profil','dos')):
    for q in P.v[v]['parties']:
        if q['id'].startswith('poing'): continue
        a=cv2.imdecode(np.frombuffer(P.i[q['image']],np.uint8),-1).astype(np.float32); a=cv2.resize(a,(int(q['w']),int(q['h']))); x,y=int(q['x']),int(q['y']); a=a[:HC-y,:LC-x]; r=o[y:y+a.shape[0],j*LC+x:j*LC+x+a.shape[1]]; r[:]=a[...,:3]*(a[...,3:]/255)+r*(1-a[...,3:]/255)
        cv2.circle(o,(j*LC+int(q['pivot'][0]),int(q['pivot'][1])),9,(0,220,255),-1)
cv2.imwrite('/tmp/arwenou.jpg',cv2.resize(o,None,fx=.32,fy=.32,interpolation=cv2.INTER_AREA))
v=np.hstack([cv2.resize(T[n][40:1130,CX-330:CX+330],None,fx=.45,fy=.45,interpolation=cv2.INTER_AREA) for n in T]); cv2.imwrite('/tmp/tetes.jpg',(v[...,:3]+120*(1-v[...,3:]/255)))
